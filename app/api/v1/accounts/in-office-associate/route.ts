import { z } from "zod";
import { OFFICE_ROLES, PERMISSIONS } from "@/src/config/authorization/authorization";
import { authorizeRequest } from "@/src/lib/auth/authorize";
import { writeAudit } from "@/src/lib/auth/audit";
import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { createInvitationToken, encryptInvitationToken } from "@/src/lib/auth/token";
import { generateUsername } from "@/src/lib/auth/username";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";

const schema = z.object({
  email: z.string().trim().email().max(320).transform((value) => value.toLowerCase()),
  displayName: z.string().trim().min(1).max(120),
  mobile: z.string().trim().min(7).max(30),
  officeRole: z.literal(OFFICE_ROLES.IN_OFFICE_ASSOCIATE),
  joiningMethod: z.enum(["IN_PERSON", "ONLINE", "CUSTOMER_REFERENCE", "PERSONAL_PLOT_BOOKING"]),
  applicantDetails: z.record(z.string(), z.unknown()).default({}),
  plotBookingDetails: z.record(z.string(), z.unknown()).optional(),
  customerReferenceDetails: z.record(z.string(), z.unknown()).optional(),
  declarationAccepted: z.literal(true),
}).strict().superRefine((value, context) => {
  if (value.joiningMethod === "ONLINE" && value.plotBookingDetails !== undefined) {
    context.addIssue({ code: "custom", path: ["plotBookingDetails"], message: "Online registration cannot include plot or payment details." });
  }
  if (value.joiningMethod === "CUSTOMER_REFERENCE" && (!value.customerReferenceDetails || Object.keys(value.customerReferenceDetails).length === 0)) {
    context.addIssue({ code: "custom", path: ["customerReferenceDetails"], message: "Customer reference details are required." });
  }
  if (value.joiningMethod !== "CUSTOMER_REFERENCE" && value.customerReferenceDetails !== undefined) {
    context.addIssue({ code: "custom", path: ["customerReferenceDetails"], message: "Customer reference details are only accepted for Customer Reference registration." });
  }
});

const invitationExpiry = () => new Date(Date.now() + Number(process.env.INVITATION_EXPIRY_HOURS ?? 24) * 60 * 60 * 1000).toISOString();

function logStorageFailure(operation: string, code?: string) {
  // Log only the operation and database error code; never log applicant data or raw DB details.
  console.error("In-Office Associate registration storage operation failed", {
    operation,
    databaseErrorCode: code ?? "NO_ERROR_OBJECT",
  });
}

export async function POST(request: Request) {
  const auth = await authorizeRequest(PERMISSIONS.USERS_CREATE);
  if (auth.response) return auth.response;
  if (!auth.identity || auth.identity.account_type !== "OFFICE" || !["ADMIN", "SUPER_ADMIN"].includes(auth.identity.office_role ?? "")) {
    return jsonError("FORBIDDEN", "Only Admin or Super Admin can create an In-Office Associate registration.", 403);
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => `${issue.path.join(".") || "request"}: ${issue.message}`).join("; ");
    return jsonError("INVALID_REQUEST", details || "Invalid In-Office Associate registration details.", 400);
  }

  const admin = createSupabaseAdminClient();
  const creatorUserId = auth.identity.auth_user_id;
  const createdAuth = await admin.auth.admin.createUser({ email: parsed.data.email, email_confirm: false });
  if (createdAuth.error || !createdAuth.data.user) {
    if (createdAuth.error?.code === "email_exists" || createdAuth.error?.status === 422) {
      return jsonError("EMAIL_ALREADY_EXISTS", "An account with this email already exists.", 409);
    }
    return jsonError("ACCOUNT_CREATION_FAILED", "Unable to create the applicant account.", 400);
  }

  const authUserId = createdAuth.data.user.id;
  const cleanupAuthUser = async () => { await admin.auth.admin.deleteUser(authUserId); };
  const sgId = await admin.rpc("generate_sg_id");
  if (sgId.error || typeof sgId.data !== "string" || !sgId.data) {
    await cleanupAuthUser();
    return jsonError("IDENTITY_CREATION_FAILED", "Unable to generate the Associate ID.", 500);
  }

  const username = generateUsername(parsed.data.displayName, sgId.data);
  const account = await admin.from("accounts").insert({
    auth_user_id: authUserId,
    sg_id: sgId.data,
    username,
    account_type: "OFFICE",
    office_role: parsed.data.officeRole,
    associate_rank: null,
    account_status: "PENDING_APPROVAL",
    display_name: parsed.data.displayName,
    mobile: parsed.data.mobile,
  }).select("id,sg_id,username,account_type,office_role,associate_rank,account_status,display_name,mobile").single();
  if (account.error || !account.data) {
    logStorageFailure("account-insert", account.error?.code);
    await cleanupAuthUser();
    return jsonError("ACCOUNT_CREATION_FAILED", "Unable to create the In-Office Associate account.", 500);
  }

  const joiningMethod = parsed.data.joiningMethod === "PERSONAL_PLOT_BOOKING" ? "IN_PERSON" : parsed.data.joiningMethod;
  const registration = await admin.from("associate_registrations").insert({
    applicant_auth_user_id: authUserId,
    created_by_user_id: creatorUserId,
    sponsor_account_id: null,
    proposed_rank: null,
    proposed_office_role: parsed.data.officeRole,
    joining_method: joiningMethod,
    applicant_details: parsed.data.applicantDetails,
    plot_booking_details: parsed.data.plotBookingDetails ?? null,
    customer_reference_details: parsed.data.customerReferenceDetails ?? null,
  }).select("id,status,sponsor_account_id,joining_method,proposed_rank,proposed_office_role").single();
  if (registration.error || !registration.data) {
    const databaseErrorCode = registration.error?.code;
    logStorageFailure("registration-insert", databaseErrorCode);
    await admin.from("accounts").delete().eq("id", account.data.id);
    await cleanupAuthUser();
    if (databaseErrorCode === "PGRST204" || databaseErrorCode === "42703") {
      return jsonError("SCHEMA_MIGRATION_REQUIRED", "The registration database is missing a required update. Contact your administrator.", 503);
    }
    return jsonError("REGISTRATION_FAILED", "Unable to create the In-Office Associate registration.", 500);
  }

  const invitation = createInvitationToken();
  const expiresAt = invitationExpiry();
  const invitationResult = await admin.from("invitations").insert({
    account_id: account.data.id,
    token_hash: invitation.hash,
    token_ciphertext: encryptInvitationToken(invitation.token),
    expires_at: expiresAt,
    created_by_user_id: creatorUserId,
  });
  if (invitationResult.error) {
    logStorageFailure("invitation-insert", invitationResult.error.code);
    await admin.from("associate_registrations").delete().eq("id", registration.data.id);
    await admin.from("accounts").delete().eq("id", account.data.id);
    await cleanupAuthUser();
    return jsonError("INVITATION_CREATE_FAILED", "Unable to create the In-Office Associate invitation.", 500);
  }

  await writeAudit("ASSOCIATE_REGISTRATION_CREATED", creatorUserId, authUserId, {
    registrationId: registration.data.id,
    proposedOfficeRole: parsed.data.officeRole,
    joiningMethod,
    sponsorAccountId: null,
  });
  return jsonSuccess({ registration: registration.data, sgId: sgId.data, username, invitationToken: invitation.token }, 201);
}
