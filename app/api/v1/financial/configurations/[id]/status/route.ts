import { z } from "zod";
import { PERMISSIONS } from "@/src/config/authorization/authorization";
import { authorizeRequest } from "@/src/lib/auth/authorize";
import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { writeAudit } from "@/src/lib/auth/audit";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";

const schema = z.object({ status: z.enum(["ACTIVE", "RETIRED"]) });

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await authorizeRequest(PERMISSIONS.FINANCIAL_CONFIG_MANAGE);
  if (auth.response) return auth.response;
  if (auth.identity!.office_role !== "SUPER_ADMIN") return jsonError("FORBIDDEN", "Only Super Admin can manage financial configuration.", 403);
  const { id } = await context.params;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("INVALID_REQUEST", "Status must be ACTIVE or RETIRED.", 400);
  const admin = createSupabaseAdminClient();
  const current = await admin.from("financial_configurations").select("id,version,status").eq("id", id).maybeSingle();
  if (current.error) return jsonError("FINANCIAL_CONFIG_LOOKUP_FAILED", "Unable to load financial configuration.", 500);
  if (!current.data) return jsonError("NOT_FOUND", "Financial configuration was not found.", 404);
  if (current.data.status === parsed.data.status) return jsonSuccess(current.data);
  if (current.data.status === "RETIRED") return jsonError("INVALID_STATUS_TRANSITION", "A retired configuration cannot be changed.", 409);
  const update = parsed.data.status === "ACTIVE"
    ? { status: "ACTIVE", activated_by_user_id: auth.identity!.auth_user_id, activated_at: new Date().toISOString() }
    : { status: "RETIRED" };
  const result = await admin.from("financial_configurations").update(update).eq("id", id).eq("status", current.data.status).select("id,version,effective_from,effective_to,status,configuration,created_at,activated_by_user_id,activated_at").maybeSingle();
  if (result.error) return jsonError(result.error.code === "23505" ? "ACTIVE_CONFIGURATION_EXISTS" : "FINANCIAL_CONFIG_STATUS_UPDATE_FAILED", "Unable to update financial configuration status.", result.error.code === "23505" ? 409 : 500);
  if (!result.data) return jsonError("INVALID_STATUS_TRANSITION", "The configuration status changed before this request completed.", 409);
  await writeAudit(`FINANCIAL_CONFIGURATION_${parsed.data.status}`, auth.identity!.auth_user_id, auth.identity!.auth_user_id, { configurationId: id, version: result.data.version });
  return jsonSuccess(result.data);
}
