import { z } from "zod";
import { PERMISSIONS } from "@/src/config/authorization/authorization";
import { authorizeRequest } from "@/src/lib/auth/authorize";
import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { writeAudit } from "@/src/lib/auth/audit";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";
const schema = z.object({ invitationId: z.string().uuid() });
export async function POST(request: Request) { const auth = await authorizeRequest(PERMISSIONS.USERS_CREATE); if (auth.response) return auth.response; const parsed = schema.safeParse(await request.json().catch(() => null)); if (!parsed.success) return jsonError("INVALID_REQUEST", "A valid invitationId is required.", 400); const admin = createSupabaseAdminClient(); const invitation = await admin.from("invitations").update({ revoked_at: new Date().toISOString(), revoked_by_user_id: auth.identity!.auth_user_id, token_ciphertext: null }).eq("id", parsed.data.invitationId).is("used_at", null).is("revoked_at", null).select("id,account_id").maybeSingle(); if (invitation.error) return jsonError("INVITATION_REVOKE_FAILED", "Unable to revoke invitation.", 500); if (!invitation.data) return jsonError("NOT_FOUND", "Active invitation not found.", 404); await writeAudit("INVITATION_REVOKED", auth.identity!.auth_user_id, null, { invitationId: invitation.data.id, accountId: invitation.data.account_id }); return jsonSuccess(invitation.data); }
