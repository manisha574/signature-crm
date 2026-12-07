import { z } from "zod";
import {
  ASSOCIATE_RANKS,
  OFFICE_ROLES,
  PERMISSIONS,
  canCreateAssociate,
  effectiveRole,
  type AssociateRank,
} from "@/src/config/authorization/authorization";
import { authorizeRequest } from "@/src/lib/auth/authorize";
import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { createInvitationToken, encryptInvitationToken } from "@/src/lib/auth/token";
import { writeAudit } from "@/src/lib/auth/audit";
import { generateUsername } from "@/src/lib/auth/username";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";

const associateRanks = Object.values(ASSOCIATE_RANKS) as [AssociateRank, ...AssociateRank[]];
const schema = z.object({
  email: z.string().trim().email().max(320).transform((value) => value.toLowerCase()),
  displayName: z.string().trim().min(1).max(120),
  mobile: z.string().trim().min(7).max(30),
  proposedRank: z.enum(associateRanks),
  joiningMethod: z.enum(["IN_PERSON", "ONLINE", "CUSTOMER_REFERENCE", "PERSONAL_PLOT_BOOKING"]),
  applicantDetails: z.record(z.string(), z.unknown()).default({}),
  plotBookingDetails: z.record(z.string(), z.unknown()).optional(),
  customerReferenceDetails: z.record(z.string(), z.unknown()).optional(),
  declarationAccepted: z.literal(true),
}).strict().superRefine((value, context) => {
  if (value.joiningMethod === "ONLINE" && value.plotBookingDetails !== undefined) {
    context.addIssue({ code: "custom", path: ["plotBookingDetails"], message: "Online registration cannot include plot or payment details." });
  }
  if (value.joiningMethod === "CUSTOMER_REFERENCE") {
    if (!value.customerReferenceDetails || Object.keys(value.customerReferenceDetails).length === 0) {
      context.addIssue({ code: "custom", path: ["customerReferenceDetails"], message: "Customer reference details are required." });
    }
  } else if (value.customerReferenceDetails !== undefined) {
    context.addIssue({ code: "custom", path: ["customerReferenceDetails"], message: "Customer reference details are only accepted for Customer Reference registration." });
  }
});

const invitationExpiry = () => new Date(Date.now() + Number(process.env.INVITATION_EXPIRY_HOURS ?? 24) * 60 * 60 * 1000).toISOString();

export async function GET(request: Request) {
  const auth = await authorizeRequest(PERMISSIONS.REGISTRATIONS_VIEW);
  if (auth.response) return auth.response;

  const status = new URL(request.url).searchParams.get("status");
  const admin = createSupabaseAdminClient();
  let query = admin
    .from("associate_registrations")
    .select("id,applicant_auth_user_id,created_by_user_id,sponsor_account_id,proposed_rank,proposed_office_role,joining_method,status,rejection_reason,decided_by_user_id,decided_at,created_at")
    .order("created_at", { ascending: false })
    .limit(100);
  if (["PENDING", "APPROVED", "REJECTED"].includes(status ?? "")) {
    query = query.eq("status", status as "PENDING" | "APPROVED" | "REJECTED");
  }

  const { data, error } = await query;
  if (error) return jsonError("REGISTRATION_LOOKUP_FAILED", "Unable to load registrations.", 500);
  return jsonSuccess(data);
}

export async function POST(request: Request) {
  const auth = await authorizeRequest(PERMISSIONS.ASSOCIATES_CREATE);
  if (auth.response) return auth.response;
  const creator = auth.identity!;
  const creatorRole = effectiveRole(creator);
  const isInOffice = creator.account_type === "OFFICE" && creator.office_role === OFFICE_ROLES.IN_OFFICE_ASSOCIATE;
  const isFieldAssociate = creator.account_type === "ASSOCIATE";
  const isAdmin = creator.account_type === "OFFICE" && creator.office_role === OFFICE_ROLES.ADMIN;
  const isSuperAdmin = creator.account_type === "OFFICE" && creator.office_role === OFFICE_ROLES.SUPER_ADMIN;

  if (!isInOffice && !isFieldAssociate && !isAdmin && !isSuperAdmin) {
    return jsonError("FORBIDDEN", "This account cannot create Associate registrations.", 403);
  }

  const requestBody = await request.json().catch(() => null);
  const parsed = schema.safeParse(requestBody);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join(".") || "request"}: ${issue.message}`)
      .join("; ");
    return jsonError("INVALID_REQUEST", details || "Invalid Associate registration.", 400);
  }
  if (!creatorRole || !canCreateAssociate(creatorRole, parsed.data.proposedRank)) {
    return jsonError("FORBIDDEN", "This role cannot create the requested Associate rank.", 403);
  }

  const sponsorAccountId = isAdmin || isSuperAdmin ? null : creator.id;
  const joiningMethod = parsed.data.joiningMethod === "PERSONAL_PLOT_BOOKING"
    ? "IN_PERSON"
    : parsed.data.joiningMethod;
  const admin = createSupabaseAdminClient();
  const createdAuth = await admin.auth.admin.createUser({
    email: parsed.data.email,
    email_confirm: false,
  });
  if (createdAuth.error || !createdAuth.data.user) {
    if (createdAuth.error?.code === "email_exists" || createdAuth.error?.status === 422) {
      return jsonError("EMAIL_ALREADY_EXISTS", "An account with this email already exists.", 409);
    }
    return jsonError("ACCOUNT_CREATION_FAILED", "Unable to create the applicant account.", 400);
  }

  const authUserId = createdAuth.data.user.id;
  let accountId: string | null = null;

  async function cleanupAfterFailure(reason: string) {
    const failedSteps: string[] = [];
    if (accountId) {
      const invitationDelete = await admin.from("invitations").delete().eq("account_id", accountId);
      if (invitationDelete.error) failedSteps.push("invitations");
      const relationshipDelete = await admin.from("associate_relationships").delete().eq("child_account_id", accountId);
      if (relationshipDelete.error) failedSteps.push("relationship");
      const registrationDelete = await admin.from("associate_registrations").delete().eq("applicant_auth_user_id", authUserId);
      if (registrationDelete.error) failedSteps.push("registration");
      const accountDelete = await admin.from("accounts").delete().eq("id", accountId);
      if (accountDelete.error) failedSteps.push("account");
    }
    const authDelete = await admin.auth.admin.deleteUser(authUserId);
    if (authDelete.error) failedSteps.push("auth-user");
    if (failedSteps.length) console.error("Associate registration cleanup incomplete", { reason, failedSteps });
  }

  const sgId = await admin.rpc("generate_sg_id");
  if (sgId.error || typeof sgId.data !== "string") {
    await cleanupAfterFailure("sg-id-generation");
    return jsonError("IDENTITY_CREATION_FAILED", "Unable to generate the Associate ID.", 500);
  }

  const username = generateUsername(parsed.data.displayName, sgId.data);
  const account = await admin.from("accounts").insert({
    auth_user_id: authUserId,
    sg_id: sgId.data,
    username,
    account_type: "ASSOCIATE",
    associate_rank: parsed.data.proposedRank,
    account_status: "PENDING_APPROVAL",
    display_name: parsed.data.displayName,
    mobile: parsed.data.mobile,
  }).select("id").single();
  if (account.error || !account.data) {
    await cleanupAfterFailure("account-insert");
    return jsonError("ACCOUNT_CREATION_FAILED", "Unable to create the Associate account.", 500);
  }
  accountId = account.data.id;

  const registration = await admin.from("associate_registrations").insert({
    applicant_auth_user_id: authUserId,
    created_by_user_id: creator.auth_user_id,
    sponsor_account_id: sponsorAccountId,
    proposed_rank: parsed.data.proposedRank,
    joining_method: joiningMethod,
    applicant_details: parsed.data.applicantDetails,
    plot_booking_details: parsed.data.plotBookingDetails ?? null,
    customer_reference_details: parsed.data.customerReferenceDetails ?? null,
  }).select("id,status,sponsor_account_id,joining_method,proposed_rank").single();
  if (registration.error || !registration.data) {
    await cleanupAfterFailure("registration-insert");
    return jsonError("REGISTRATION_FAILED", "Unable to create the Associate registration.", 500);
  }

  if (sponsorAccountId) {
    const relationship = await admin.from("associate_relationships").insert({
      child_account_id: accountId,
      parent_account_id: sponsorAccountId,
      created_by_user_id: creator.auth_user_id,
      relationship_status: "PENDING",
    });
    if (relationship.error) {
      await cleanupAfterFailure("relationship-insert");
      return jsonError("SPONSORSHIP_FAILED", "Unable to create the sponsorship relationship.", 500);
    }
  }

  const invitation = createInvitationToken();
  const expiresAt = invitationExpiry();
  const invitationResult = await admin.from("invitations").insert({
    account_id: accountId,
    token_hash: invitation.hash,
    token_ciphertext: encryptInvitationToken(invitation.token),
    expires_at: expiresAt,
    created_by_user_id: creator.auth_user_id,
  });
  if (invitationResult.error) {
    await cleanupAfterFailure("invitation-insert");
    return jsonError("INVITATION_CREATE_FAILED", "Unable to create the Associate invitation.", 500);
  }

  try {
    await writeAudit("ASSOCIATE_REGISTRATION_CREATED", creator.auth_user_id, authUserId, {
      registrationId: registration.data.id,
      proposedRank: parsed.data.proposedRank,
      joiningMethod,
      sponsorAccountId,
    });
  } catch {
    await cleanupAfterFailure("audit-write");
    return jsonError("AUDIT_WRITE_FAILED", "Unable to record the Associate registration.", 500);
  }

  return jsonSuccess({
    registration: registration.data,
    sgId: sgId.data,
    username,
    invitationToken: invitation.token,
  }, 201);
}
