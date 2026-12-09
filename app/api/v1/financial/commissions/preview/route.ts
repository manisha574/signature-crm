import { z } from "zod";
import { PERMISSIONS } from "@/src/config/authorization/authorization";
import { authorizeRequest } from "@/src/lib/auth/authorize";
import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";

const schema = z.object({ bookingId: z.string().uuid(), configurationVersion: z.string().min(1).max(64) });

export async function POST(request: Request) {
  const auth = await authorizeRequest(PERMISSIONS.COMMISSIONS_PREVIEW);
  if (auth.response) return auth.response;
  if (auth.identity!.office_role !== "SUPER_ADMIN") return jsonError("FORBIDDEN", "Only Super Admin can preview commission calculations.", 403);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("INVALID_REQUEST", "Invalid commission preview request.", 400);
  const admin = createSupabaseAdminClient();
  const booking = await admin.from("customer_bookings").select("id,associate_account_id,booking_status,payment_status,booking_amount,final_agreed_price_paise").eq("id", parsed.data.bookingId).maybeSingle();
  if (booking.error) return jsonError("COMMISSION_PREVIEW_FAILED", "Unable to load booking.", 500);
  if (!booking.data) return jsonError("BOOKING_NOT_FOUND", "Booking was not found.", 400);
  if (booking.data.booking_status !== "APPROVED" || booking.data.payment_status !== "VERIFIED") return jsonError("BOOKING_NOT_QUALIFIED", "Booking is not approved and verified.", 400);
  if (!booking.data.booking_amount || booking.data.booking_amount <= 0) return jsonError("ELIGIBLE_PAYMENT_REQUIRED", "Verified eligible payment is required.", 400);
  if (!booking.data.final_agreed_price_paise || booking.data.final_agreed_price_paise <= 0) return jsonError("FINAL_PRICE_REQUIRED", "Final agreed price is required.", 400);
  const seller = await admin.from("accounts").select("id,auth_user_id,sg_id,associate_rank,account_type,account_status").eq("id", booking.data.associate_account_id).single();
  if (seller.error || seller.data.account_type !== "ASSOCIATE" || !seller.data.associate_rank) return jsonError("DIRECT_SELLER_INVALID", "Direct seller is invalid.", 400);
  if (seller.data.account_status !== "ACTIVE") return jsonError("DIRECT_SELLER_NOT_ACTIVE", "Direct seller is not active.", 400);
  const config = await admin.from("financial_configurations").select("version,configuration").eq("version", parsed.data.configurationVersion).eq("status", "ACTIVE").single();
  if (config.error) return jsonError("CONFIGURATION_NOT_ACTIVE", "Configuration is not active.", 400);
  const directRate = Number((config.data.configuration as Record<string, Record<string, unknown>>).directRates?.[seller.data.associate_rank] ?? NaN);
  if (!Number.isFinite(directRate)) return jsonError("DIRECT_RATE_NOT_APPROVED", "Direct seller rate is not approved.", 400);
  const eligiblePaymentPaise = Math.round(Number(booking.data.booking_amount) * 100);
  const entitlements: Array<Record<string, unknown>> = [{ beneficiaryAccountId: seller.data.id, beneficiaryRank: seller.data.associate_rank, commissionType: "DIRECT", rateBps: Math.round(directRate * 100), amountPaise: Math.round(Number(booking.data.booking_amount) * directRate), status: "GENERATED" }];
  const hierarchy = [] as Array<Record<string, unknown>>;
  let childId = seller.data.id;
  for (let depth = 1; depth <= 100; depth += 1) {
    const relationship = await admin.from("associate_relationships").select("parent_account_id,relationship_status").eq("child_account_id", childId).eq("relationship_status", "ACTIVE").maybeSingle();
    if (relationship.error) return jsonError("COMMISSION_PREVIEW_FAILED", "Unable to resolve hierarchy.", 500);
    if (!relationship.data) break;
    const parent = await admin.from("accounts").select("id,auth_user_id,sg_id,associate_rank,account_status").eq("id", relationship.data.parent_account_id).single();
    if (parent.error || !parent.data.associate_rank) return jsonError("MISSING_UPLINE_RANK", "An upline has no associate rank.", 400);
    hierarchy.push({ accountId: parent.data.id, authUserId: parent.data.auth_user_id, sgId: parent.data.sg_id, rank: parent.data.associate_rank, accountStatus: parent.data.account_status, depth });
    const leadershipRate = Number((config.data.configuration as Record<string, Record<string, unknown>>).leadershipRates?.[parent.data.associate_rank] ?? NaN);
    if (parent.data.account_status !== "ACTIVE") entitlements.push({ beneficiaryAccountId: null, beneficiaryRank: parent.data.associate_rank, commissionType: "LEADERSHIP", rateBps: Number.isFinite(leadershipRate) ? Math.round(leadershipRate * 100) : null, amountPaise: 0, status: "ON_HOLD", holdReason: "Upline account is not active" });
    else if (Number.isFinite(leadershipRate)) entitlements.push({ beneficiaryAccountId: parent.data.id, beneficiaryRank: parent.data.associate_rank, commissionType: "LEADERSHIP", rateBps: Math.round(leadershipRate * 100), amountPaise: Math.round(Number(booking.data.booking_amount) * leadershipRate), status: "GENERATED" });
    else entitlements.push({ beneficiaryAccountId: null, beneficiaryRank: parent.data.associate_rank, commissionType: "LEADERSHIP", rateBps: null, amountPaise: 0, status: "RETAINED_BY_COMPANY", holdReason: "No approved leadership rate for upline rank" });
    childId = parent.data.id;
  }
  if (hierarchy.length >= 100) return jsonError("HIERARCHY_DEPTH_EXCEEDED", "Hierarchy exceeds the technical preview depth limit.", 400);
  return jsonSuccess({ bookingId: booking.data.id, commissionBasePaise: eligiblePaymentPaise, finalAgreedPricePaise: booking.data.final_agreed_price_paise, configurationVersion: config.data.version, hierarchySnapshot: hierarchy, entitlements });
}
