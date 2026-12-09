import { createHash } from "node:crypto";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { writeAudit } from "@/src/lib/auth/audit";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";

const schema = z.object({ token: z.string().min(32), password: z.string().min(8).max(128) });
const hash = (token: string) => createHash("sha256").update(token).digest("hex");

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("INVALID_REQUEST", "A valid invitation token and password are required.", 400);
  const admin = createSupabaseAdminClient();
  const invitation = await admin.from("invitations").select("id,account_id,expires_at,used_at,revoked_at,accounts!inner(auth_user_id,account_status,account_type)").eq("token_hash", hash(parsed.data.token)).maybeSingle();
  if (invitation.error || !invitation.data) return jsonError("INVALID_INVITATION", "This invitation is invalid.", 400);
  if (invitation.data.used_at || invitation.data.revoked_at || new Date(invitation.data.expires_at) <= new Date()) return jsonError("INVITATION_EXPIRED", "This invitation is no longer valid.", 400);
  const account = invitation.data.accounts as unknown as { auth_user_id: string; account_status: string; account_type: string };
  if (!["INVITED", "PENDING_APPROVAL"].includes(account.account_status)) return jsonError("INVITATION_NOT_READY", "This invitation is not ready for password setup.", 409);

  const consumedAt = new Date().toISOString();
  const consumed = await admin.from("invitations").update({ used_at: consumedAt }).eq("id", invitation.data.id).is("used_at", null).is("revoked_at", null).select("id").maybeSingle();
  if (consumed.error || !consumed.data) return jsonError("INVITATION_ALREADY_USED", "This invitation has already been used.", 409);
  const updateUser = await admin.auth.admin.updateUserById(account.auth_user_id, { password: parsed.data.password, email_confirm: true });
  if (updateUser.error) {
    await admin.from("invitations").update({ used_at: null }).eq("id", invitation.data.id).eq("used_at", consumedAt).is("revoked_at", null);
    return jsonError("PASSWORD_SETUP_FAILED", "Password setup failed.", 400);
  }
  const accountStatus = account.account_status === "PENDING_APPROVAL" ? "PENDING_APPROVAL" : account.account_type === "ASSOCIATE" ? "RESTRICTED" : "ACTIVE";
  const accountUpdate = await admin.from("accounts").update({ account_status: accountStatus, password_set_at: new Date().toISOString() }).eq("id", invitation.data.account_id).in("account_status", ["INVITED", "PENDING_APPROVAL"]).select("id").maybeSingle();
  if (accountUpdate.error || !accountUpdate.data) {
    await admin.from("invitations").update({ used_at: null }).eq("id", invitation.data.id).eq("used_at", consumedAt).is("revoked_at", null);
    return jsonError("ACCOUNT_UPDATE_FAILED", "Unable to persist password setup.", 500);
  }
  await writeAudit("INVITATION_CONSUMED", null, account.auth_user_id, { invitationId: invitation.data.id });
  return jsonSuccess({ accountId: invitation.data.account_id, accountStatus });
}
