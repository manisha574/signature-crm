import { z } from "zod";
import { PERMISSIONS } from "@/src/config/authorization/authorization";
import { authorizeRequest } from "@/src/lib/auth/authorize";
import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { writeAudit } from "@/src/lib/auth/audit";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";

const schema = z.object({});

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await authorizeRequest(PERMISSIONS.COMMISSION_STATEMENTS_MANAGE);
  if (auth.response) return auth.response;
  if (!auth.identity!.office_role || !["ADMIN", "SUPER_ADMIN"].includes(auth.identity!.office_role)) return jsonError("FORBIDDEN", "Only authorized office users can evaluate targets.", 403);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("INVALID_REQUEST", "Invalid target evaluation request.", 400);
  const { id } = await context.params;
  const admin = createSupabaseAdminClient();
  const target = await admin.from("commission_targets").select("id,associate_account_id,project_key,minimum_booking_amount_paise,period_start,period_end,target_plot_count,incentive_amount_paise,status").eq("id", id).maybeSingle();
  if (target.error) return jsonError("TARGET_LOOKUP_FAILED", "Unable to load target.", 500);
  if (!target.data) return jsonError("NOT_FOUND", "Target was not found.", 404);
  let bookings = admin.from("customer_bookings").select("id", { count: "exact", head: false }).eq("associate_account_id", target.data.associate_account_id).eq("booking_status", "APPROVED").eq("payment_status", "VERIFIED").is("cancelled_at", null).is("refunded_at", null).gte("created_at", `${target.data.period_start}T00:00:00.000Z`).lte("created_at", `${target.data.period_end}T23:59:59.999Z`).gte("booking_amount", Number(target.data.minimum_booking_amount_paise) / 100);
  if (target.data.project_key !== "ALL_PROJECTS") bookings = bookings.eq("booking_details->>projectName", target.data.project_key);
  const bookingsResult = await bookings;
  if (bookingsResult.error) return jsonError("TARGET_EVALUATION_FAILED", "Unable to count eligible verified bookings.", 500);
  const eligiblePlotCount = bookingsResult.count ?? 0;
  const achieved = eligiblePlotCount >= target.data.target_plot_count;
  const existing = await admin.from("incentive_entitlements").select("*").eq("target_id", id).eq("associate_account_id", target.data.associate_account_id).maybeSingle();
  if (existing.error) return jsonError("INCENTIVE_LOOKUP_FAILED", "Unable to load incentive entitlement.", 500);
  if (existing.data) {
    const updated = await admin.from("incentive_entitlements").update({ eligible_plot_count: eligiblePlotCount, target_plot_count: target.data.target_plot_count, incentive_amount_paise: achieved ? target.data.incentive_amount_paise : 0 }).eq("id", existing.data.id).eq("status", "GENERATED").select("*").maybeSingle();
    return jsonSuccess({ target: target.data, eligiblePlotCount, achieved, incentive: updated.data ?? existing.data });
  }
  const incentive = await admin.from("incentive_entitlements").insert({ target_id: id, associate_account_id: target.data.associate_account_id, eligible_plot_count: eligiblePlotCount, target_plot_count: target.data.target_plot_count, incentive_amount_paise: achieved ? target.data.incentive_amount_paise : 0, status: "GENERATED" }).select("*").single();
  if (incentive.error) return jsonError("INCENTIVE_CREATE_FAILED", "Unable to create incentive evaluation.", 500);
  await writeAudit("INCENTIVE_EVALUATED_PENDING_POLICY", auth.identity!.auth_user_id, auth.identity!.auth_user_id, { targetId: id, eligiblePlotCount, achieved });
  return jsonSuccess({ target: target.data, eligiblePlotCount, achieved, incentive: incentive.data }, 201);
}
