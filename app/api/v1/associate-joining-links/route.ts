import { createHash } from "node:crypto";
import { z } from "zod";
import { ASSOCIATE_RANKS, PERMISSIONS, canCreateAssociate, effectiveRole, type AssociateRank } from "@/src/config/authorization/authorization";
import { authorizeRequest } from "@/src/lib/auth/authorize";
import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { createInvitationToken } from "@/src/lib/auth/token";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";
import { writeAudit } from "@/src/lib/auth/audit";

const ranks = Object.values(ASSOCIATE_RANKS) as AssociateRank[];
const hash = (value: string) => createHash("sha256").update(value).digest("hex");
const expiresAt = () => new Date(Date.now() + Number(process.env.JOINING_LINK_EXPIRY_HOURS ?? 168) * 60 * 60 * 1000).toISOString();
function sponsorRole(account: { account_type: string; office_role: string | null; associate_rank: string | null }) {
  return effectiveRole(account as Parameters<typeof effectiveRole>[0]);
}
function allowedRanksForSponsor(account: { account_type: string; office_role: string | null; associate_rank: string | null }) {
  const role = sponsorRole(account);
  return role ? ranks.filter((rank) => canCreateAssociate(role, rank)) : [];
}

function sponsorRole(account: { account_type: string; office_role: string | null; associate_rank: string | null }) {
  return effectiveRole(account as Parameters<typeof effectiveRole>[0]);
}

function allowedRanksForSponsor(account: { account_type: string; office_role: string | null; associate_rank: string | null }) {
  const role = sponsorRole(account);
  return role ? ranks.filter((rank) => canCreateAssociate(role, rank)) : [];
}

const applicantSchema = z.object({
  email: z.string().trim().email().max(320).transform((value) => value.toLowerCase()),
  displayName: z.string().trim().min(1).max(120),
  mobile: z.string().trim().min(7).max(30),
  proposedRank: z.enum(ranks as [AssociateRank, ...AssociateRank[]]),
  applicantDetails: z.record(z.string(), z.unknown()).default({}),
  declarationAccepted: z.literal(true),
}).strict();

export async function POST() {
  const auth = await authorizeRequest(PERMISSIONS.ASSOCIATES_CREATE);
  if (auth.response) return auth.response;
  const role = effectiveRole(auth.identity!);
  if (!role || !ranks.some((rank) => canCreateAssociate(role, rank))) return jsonError("FORBIDDEN", "This account cannot create joining links.", 403);
  const token = createInvitationToken();
  const admin = createSupabaseAdminClient();
  const created = await admin.from("associate_joining_links").insert({ token_hash: token.hash, sponsor_account_id: auth.identity!.id, expires_at: expiresAt() }).select("id,expires_at").single();
  if (created.error || !created.data) return jsonError("JOINING_LINK_CREATE_FAILED", "Unable to create the joining link.", 500);
  await writeAudit("ASSOCIATE_JOINING_LINK_CREATED", auth.identity!.auth_user_id, null, { linkId: created.data.id, sponsorAccountId: auth.identity!.id });
  return jsonSuccess({ linkId: created.data.id, token: token.token, path: `/join?token=${encodeURIComponent(token.token)}`, expiresAt: created.data.expires_at }, 201);
}

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token");
  if (!token) return jsonError("INVALID_JOINING_LINK", "Joining link token is required.", 400);
  const admin = createSupabaseAdminClient();
  const result = await admin.from("associate_joining_links").select("id,expires_at,revoked_at,sponsor_account_id,accounts!inner(display_name,sg_id,username,account_type,office_role,associate_rank,account_status)").eq("token_hash", hash(token)).maybeSingle();
  const sponsor = Array.isArray(result.data?.accounts) ? result.data.accounts[0] : result.data?.accounts;
  if (result.error || !result.data || !sponsor || result.data.revoked_at || (result.data.expires_at && new Date(result.data.expires_at) <= new Date()) || !["ACTIVE", "RESTRICTED"].includes(sponsor.account_status)) return jsonError("INVALID_JOINING_LINK", "This joining link is invalid or expired.", 400);
  const allowedRanks = allowedRanksForSponsor(sponsor);
  return jsonSuccess({ linkId: result.data.id, expiresAt: result.data.expires_at, sponsor: { displayName: sponsor.display_name, sgId: sponsor.sg_id, username: sponsor.username, rank: sponsor.associate_rank, officeRole: sponsor.office_role }, allowedRanks });
}

export async function PUT(request: Request) {
  const token = new URL(request.url).searchParams.get("token");
  if (!token) return jsonError("INVALID_JOINING_LINK", "Joining link token is required.", 400);
  const parsed = applicantSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("INVALID_REQUEST", "Invalid Associate details.", 400);
  const admin = createSupabaseAdminClient();
  const link = await admin.from("associate_joining_links").select("id,expires_at,revoked_at,sponsor_account_id,accounts!inner(auth_user_id,display_name,sg_id,account_type,office_role,associate_rank,account_status)").eq("token_hash", hash(token)).maybeSingle();
  const sponsor = Array.isArray(link.data?.accounts) ? link.data.accounts[0] : link.data?.accounts;
  if (link.error || !link.data || !sponsor || link.data.revoked_at || (link.data.expires_at && new Date(link.data.expires_at) <= new Date()) || sponsor.account_status !== "ACTIVE") return jsonError("INVALID_JOINING_LINK", "This joining link is invalid or expired.", 400);
  if (!allowedRanksForSponsor(sponsor).includes(parsed.data.proposedRank)) return jsonError("FORBIDDEN", "The selected rank is not permitted for this sponsor.", 403);

  const createdAuth = await admin.auth.admin.createUser({ email: parsed.data.email, email_confirm: false });
  if (createdAuth.error || !createdAuth.data.user) return jsonError(createdAuth.error?.code === "email_exists" ? "EMAIL_ALREADY_EXISTS" : "ACCOUNT_CREATION_FAILED", "Unable to create the applicant account.", 409);
  const authUserId = createdAuth.data.user.id;
  const sgId = await admin.rpc("generate_sg_id");
  if (sgId.error || typeof sgId.data !== "string") { await admin.auth.admin.deleteUser(authUserId); return jsonError("IDENTITY_CREATION_FAILED", "Unable to generate the Associate ID.", 500); }
  const username = `${parsed.data.displayName.trim().split(/\s+/)[0].replace(/[^A-Za-z0-9]/g, "") || "User"}.${sgId.data.replace(/^SG/, "").slice(-5)}`;
  const account = await admin.from("accounts").insert({ auth_user_id: authUserId, sg_id: sgId.data, username, account_type: "ASSOCIATE", office_role: null, associate_rank: parsed.data.proposedRank, account_status: "PENDING_APPROVAL", display_name: parsed.data.displayName, mobile: parsed.data.mobile }).select("id").single();
  if (account.error || !account.data) { await admin.auth.admin.deleteUser(authUserId); return jsonError("ACCOUNT_CREATION_FAILED", "Unable to create the applicant profile.", 500); }
  const registration = await admin.from("associate_registrations").insert({ applicant_auth_user_id: authUserId, created_by_user_id: sponsor.auth_user_id, sponsor_account_id: link.data.sponsor_account_id, proposed_rank: parsed.data.proposedRank, joining_method: "ONLINE", applicant_details: parsed.data.applicantDetails }).select("id,status,proposed_rank,joining_method,sponsor_account_id").single();
  if (registration.error || !registration.data) return jsonError("REGISTRATION_FAILED", "Unable to create the registration.", 500);
  const invitation = createInvitationToken();
  const invitationResult = await admin.from("invitations").insert({ account_id: account.data.id, token_hash: invitation.hash, expires_at: expiresAt(), created_by_user_id: authUserId });
  if (invitationResult.error) return jsonError("INVITATION_CREATE_FAILED", "Unable to create password setup invitation.", 500);
  await admin.from("associate_relationships").insert({ child_account_id: account.data.id, parent_account_id: link.data.sponsor_account_id, created_by_user_id: authUserId, relationship_status: "PENDING" });
  await writeAudit("ASSOCIATE_REGISTRATION_CREATED", null, authUserId, { registrationId: registration.data.id, sponsorAccountId: link.data.sponsor_account_id, source: "DASHBOARD_JOINING_LINK" });
  return jsonSuccess({ registration: registration.data, sgId: sgId.data, username, invitationToken: invitation.token }, 201);
}
