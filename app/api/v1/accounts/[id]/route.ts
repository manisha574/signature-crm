import { authorizeRequest } from "@/src/lib/auth/authorize";
import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { PERMISSIONS } from "@/src/config/authorization/authorization";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) { const auth = await authorizeRequest(PERMISSIONS.USERS_VIEW); if (auth.response) return auth.response; const { id } = await params; const { data, error } = await createSupabaseAdminClient().from("accounts").select("id,auth_user_id,sg_id,username,account_type,office_role,associate_rank,account_status,display_name,mobile,created_at,updated_at").eq("id", id).maybeSingle(); if (error) return jsonError("ACCOUNT_LOOKUP_FAILED", "Unable to load account.", 500); if (!data) return jsonError("NOT_FOUND", "Account not found.", 404); return jsonSuccess(data); }
