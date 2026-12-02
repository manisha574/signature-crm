import { authorizeRequest } from "@/src/lib/auth/authorize";
import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { PERMISSIONS } from "@/src/config/authorization/authorization";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";
export async function GET(request: Request) { const auth = await authorizeRequest(PERMISSIONS.AUDIT_VIEW); if (auth.response) return auth.response; const params = new URL(request.url).searchParams; const eventType = params.get("eventType"); let query = createSupabaseAdminClient().from("security_audit_logs").select("id,actor_user_id,target_user_id,event_type,metadata,correlation_id,created_at").order("created_at", { ascending: false }).limit(100); if (eventType) query = query.eq("event_type", eventType); const { data, error } = await query; if (error) return jsonError("AUDIT_LOOKUP_FAILED", "Unable to load audit logs.", 500); return jsonSuccess(data); }
