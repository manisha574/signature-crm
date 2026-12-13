import { z } from "zod";
import { PERMISSIONS } from "@/src/config/authorization/authorization";
import { authorizeRequest } from "@/src/lib/auth/authorize";
import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { writeAudit } from "@/src/lib/auth/audit";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";

const schema = z.object({ status: z.enum(["VERIFIED", "APPROVED"]) });

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await authorizeRequest(PERMISSIONS.COMMISSION_STATEMENTS_MANAGE);
  if (auth.response) return auth.response;
  if (auth.identity!.office_role !== "SUPER_ADMIN") return jsonError("FORBIDDEN", "Only Super Admin can verify and approve incentives.", 403);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("INVALID_REQUEST", "Status must be VERIFIED or APPROVED.", 400);
  const { id } = await context.params;
  const current = await createSupabaseAdminClient().from("incentive_entitlements").select("id,status,target_id").eq("id", id).maybeSingle();
  if (current.error) return jsonError("INCENTIVE_LOOKUP_FAILED", "Unable to load incentive.", 500);
  if (!current.data) return jsonError("NOT_FOUND", "Incentive was not found.", 404);
  const expected = parsed.data.status === "VERIFIED" ? "GENERATED" : "VERIFIED";
  const result = await createSupabaseAdminClient().from("incentive_entitlements").update({ status: parsed.data.status }).eq("id", id).eq("status", expected).select("*").maybeSingle();
  if (result.error) return jsonError("INCENTIVE_STATUS_UPDATE_FAILED", "Unable to update incentive status.", 500);
  if (!result.data) return jsonError("INVALID_STATUS_TRANSITION", "Incentive is not in the required status.", 409);
  await writeAudit(`INCENTIVE_${parsed.data.status}`, auth.identity!.auth_user_id, auth.identity!.auth_user_id, { incentiveId: id, targetId: current.data.target_id });
  return jsonSuccess(result.data);
}
