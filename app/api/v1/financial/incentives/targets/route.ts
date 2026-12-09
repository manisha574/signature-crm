import { z } from "zod";
import { PERMISSIONS } from "@/src/config/authorization/authorization";
import { authorizeRequest } from "@/src/lib/auth/authorize";
import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";

const schema = z.object({ associateAccountId: z.string().uuid(), periodStart: z.string().date(), periodEnd: z.string().date(), targetPlotCount: z.number().int().positive(), incentiveAmountPaise: z.string().regex(/^\d+$/).optional() });

export async function POST(request: Request) {
  const auth = await authorizeRequest(PERMISSIONS.COMMISSIONS_CALCULATE);
  if (auth.response) return auth.response;
  if (auth.identity!.office_role !== "SUPER_ADMIN") return jsonError("FORBIDDEN", "Only Super Admin can create commission targets.", 403);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("INVALID_REQUEST", "Invalid commission target.", 400);
  const result = await createSupabaseAdminClient().from("commission_targets").insert({ associate_account_id: parsed.data.associateAccountId, period_start: parsed.data.periodStart, period_end: parsed.data.periodEnd, target_plot_count: parsed.data.targetPlotCount, incentive_amount_paise: parsed.data.incentiveAmountPaise ?? "300000", created_by_user_id: auth.identity!.auth_user_id }).select("id,associate_account_id,period_start,period_end,target_plot_count,incentive_amount_paise,status,created_at").single();
  if (result.error) return jsonError(result.error.code === "23505" ? "TARGET_EXISTS" : "TARGET_CREATE_FAILED", "Unable to create commission target.", result.error.code === "23505" ? 409 : 500);
  return jsonSuccess(result.data, 201);
}

export async function GET() {
  const auth = await authorizeRequest(PERMISSIONS.COMMISSIONS_CALCULATE);
  if (auth.response) return auth.response;
  const query = createSupabaseAdminClient().from("commission_targets").select("id,associate_account_id,period_start,period_end,target_plot_count,incentive_amount_paise,status,created_at").order("period_start", { ascending: false });
  const { data, error } = await query;
  if (error) return jsonError("TARGET_LOOKUP_FAILED", "Unable to load commission targets.", 500);
  return jsonSuccess(data);
}
