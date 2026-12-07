import { z } from "zod";
import { PERMISSIONS } from "@/src/config/authorization/authorization";
import { authorizeRequest } from "@/src/lib/auth/authorize";
import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { createInvitationToken, encryptInvitationToken } from "@/src/lib/auth/token";
import { writeAudit } from "@/src/lib/auth/audit";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";

const schema = z.object({ accountId: z.string().uuid() });
const expiryMs = () => Number(process.env.INVITATION_EXPIRY_HOURS ?? 24) * 60 * 60 * 1000;

export async function POST(request: Request) {
  const auth = await authorizeRequest(PERMISSIONS.USERS_CREATE);
  if (auth.response) return auth.response;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("INVALID_REQUEST", "A valid accountId is required.", 400);

  const admin = createSupabaseAdminClient();
  const account = await admin.from("accounts").select("id,auth_user_id,account_status")
    .eq("id", parsed.data.accountId).maybeSingle();
  if (account.error || !account.data) return jsonError("NOT_FOUND", "Account not found.", 404);
  if (account.data.account_status !== "INVITED") {
    return jsonError("INVITATION_NOT_READY", "Only invited accounts can receive an invitation.", 409);
  }

  const invitation = createInvitationToken();
  const expiresAt = new Date(Date.now() + expiryMs()).toISOString();
  const created = await admin.from("invitations").insert({
    account_id: account.data.id,
    token_hash: invitation.hash,
    token_ciphertext: encryptInvitationToken(invitation.token),
    expires_at: expiresAt,
    created_by_user_id: auth.identity!.auth_user_id,
  }).select("id").single();
  if (created.error || !created.data) {
    return jsonError("INVITATION_CREATE_FAILED", "Unable to create invitation.", 500);
  }

  const revoked = await admin.from("invitations").update({
    revoked_at: new Date().toISOString(),
    revoked_by_user_id: auth.identity!.auth_user_id,
    token_ciphertext: null,
  }).eq("account_id", account.data.id).neq("id", created.data.id)
    .is("used_at", null).is("revoked_at", null);
  if (revoked.error) return jsonError("INVITATION_ROTATION_FAILED", "Unable to replace the previous invitation.", 500);

  await writeAudit("INVITATION_RESENT", auth.identity!.auth_user_id, account.data.auth_user_id, { accountId: account.data.id });
  return jsonSuccess({ invitationToken: invitation.token, expiresAt }, 201);
}
