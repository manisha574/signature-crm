import { z } from "zod";
import { PERMISSIONS } from "@/src/config/authorization/authorization";
import { authorizeRequest } from "@/src/lib/auth/authorize";
import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { writeAudit } from "@/src/lib/auth/audit";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";

const schema = z.object({ status: z.enum(["APPROVED", "REJECTED"]), rejectionReason: z.string().trim().min(1).max(500).optional() });

export async function PATCH(request: Request, context: { params: Promise<unknown> }) {
  const auth = await authorizeRequest(PERMISSIONS.PAYMENTS_VERIFY);
  if (auth.response) return auth.response;
  if (auth.identity!.office_role !== "SUPER_ADMIN") return jsonError("FORBIDDEN", "Only Super Admin can approve cancellations.", 403);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("INVALID_REQUEST", "Invalid cancellation decision.", 400);
  const { id } = await context.params as { id: string };
  const admin = createSupabaseAdminClient();
  const cancellation = await admin.from("cancellation_requests").select("id,booking_id,status").eq("id", id).maybeSingle();
  if (cancellation.error || !cancellation.data) return jsonError("NOT_FOUND", "Cancellation request was not found.", 404);
  if (cancellation.data.status !== "REQUESTED") return jsonError("INVALID_STATUS_TRANSITION", "Cancellation has already been decided.", 409);
  if (parsed.data.status === "REJECTED") {
    const rejected = await admin.from("cancellation_requests").update({ status: "REJECTED", rejection_reason: parsed.data.rejectionReason ?? "Rejected", decided_by_user_id: auth.identity!.auth_user_id, decided_at: new Date().toISOString() }).eq("id", id).eq("status", "REQUESTED").select("*").single();
    if (rejected.error) return jsonError("CANCELLATION_UPDATE_FAILED", "Unable to reject cancellation.", 500);
    return jsonSuccess(rejected.data);
  }
  const payments = await admin.from("customer_payments").select("amount_paise").eq("booking_id", cancellation.data.booking_id).eq("status", "VERIFIED");
  if (payments.error) return jsonError("REFUND_CALCULATION_FAILED", "Unable to load verified payments.", 500);
  const total = (payments.data ?? []).reduce((sum, payment) => sum + Number(payment.amount_paise), 0);
  const deduction = Math.round(total * 0.4);
  const refundable = total - deduction;
  const approved = await admin.from("cancellation_requests").update({ status: "APPROVED", decided_by_user_id: auth.identity!.auth_user_id, decided_at: new Date().toISOString() }).eq("id", id).eq("status", "REQUESTED").select("*").single();
  if (approved.error) return jsonError("CANCELLATION_UPDATE_FAILED", "Unable to approve cancellation.", 500);
  const refund = await admin.from("refund_calculations").insert({ cancellation_request_id: id, total_paid_paise: total, deduction_paise: deduction, refundable_amount_paise: refundable }).select("*").single();
  if (refund.error) return jsonError("REFUND_CALCULATION_FAILED", "Unable to create refund calculation.", 500);
  await admin.from("customer_bookings").update({ booking_status: "CANCELLED", cancelled_at: new Date().toISOString() }).eq("id", cancellation.data.booking_id);
  const calculations = await admin.from("commission_calculations").select("id").eq("booking_id", cancellation.data.booking_id);
  if (calculations.data?.length) await admin.from("commission_entitlements").update({ status: "REVERSED", hold_reason: "Unpaid commission reversed after approved cancellation" }).in("calculation_id", calculations.data.map((calculation) => calculation.id)).neq("status", "PAID");
  await writeAudit("BOOKING_CANCELLATION_APPROVED", auth.identity!.auth_user_id, auth.identity!.auth_user_id, { bookingId: cancellation.data.booking_id, cancellationId: id, totalPaidPaise: total, deductionPaise: deduction, refundablePaise: refundable });
  return jsonSuccess({ cancellation: approved.data, refund: refund.data });
}
