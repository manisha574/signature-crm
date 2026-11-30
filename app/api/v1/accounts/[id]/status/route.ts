import { z } from "zod";
import { PERMISSIONS, ACCOUNT_STATUSES } from "@/src/config/authorization/authorization";
import { authorizeRequest } from "@/src/lib/auth/authorize";
import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { writeAudit } from "@/src/lib/auth/audit";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";
const schema = z.object({ status: z.enum(Object.values(ACCOUNT_STATUSES) as [string, ...string[]]) });
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) { const auth = await authorizeRequest(PERMISSIONS.USERS_SUSPEND); if (auth.response) return auth.response; const parsed = schema.safeParse(await request.json().catch(() => null)); if (!parsed.success) return jsonError("INVALID_REQUEST", "Invalid account status.", 400); const { id } = await params; const admin = createSupabaseAdminClient(); const { data, error } = await admin.from("accounts").update({ account_status: parsed.data.status }).eq("id", id).neq("office_role", "SUPER_ADMIN").select("id,sg_id,account_status").maybeSingle(); if (error) return jsonError("STATUS_UPDATE_FAILED", "Unable to update account status.", 500); if (!data) return jsonError("NOT_FOUND", "Account not found.", 404); await writeAudit("ACCOUNT_STATUS_CHANGED", auth.identity!.auth_user_id, id, { status: parsed.data.status }); return jsonSuccess(data); }
