import { z } from "zod";
import { PERMISSIONS } from "@/src/config/authorization/authorization";
import { authorizeRequest } from "@/src/lib/auth/authorize";
import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { writeAudit } from "@/src/lib/auth/audit";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";

const schema = z.object({ targetPlotCount: z.number().int().positive().optional(), minimumBookingAmountPaise: z.string().regex(/^\d+$/).optional(), incentiveAmountPaise: z.string().regex(/^\d+$/).optional(), status: z.enum(["ACTIVE", "CLOSED"]).optional() });

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await authorizeRequest(PERMISSIONS.COMMISSIONS_CALCULATE);
  if (auth.response) return auth.response;
  if (auth.identity!.office_role !== "SUPER_ADMIN") return jsonError("FORBIDDEN", "Only Super Admin can modify targets.", 403);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("INVALID_REQUEST", "Invalid target modification.", 400);
  const { id } = await context.params;
  const result = await createSupabaseAdminClient().from("commission_targets").update({ target_plot_count: parsed.data.targetPlotCount, minimum_booking_amount_paise: parsed.data.minimumBookingAmountPaise, incentive_amount_paise: parsed.data.incentiveAmountPaise, status: parsed.data.status }).eq("id", id).select("id,associate_account_id,project_key,minimum_booking_amount_paise,period_start,period_end,target_plot_count,incentive_amount_paise,status,created_at").maybeSingle();
  if (result.error) return jsonError("TARGET_UPDATE_FAILED", "Unable to modify target.", 500);
  if (!result.data) return jsonError("NOT_FOUND", "Target was not found.", 404);
  await writeAudit("COMMISSION_TARGET_UPDATED", auth.identity!.auth_user_id, auth.identity!.auth_user_id, { targetId: id });
  return jsonSuccess(result.data);
}
