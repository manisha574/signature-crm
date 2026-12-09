import { z } from "zod";
import { PERMISSIONS } from "@/src/config/authorization/authorization";
import { authorizeRequest } from "@/src/lib/auth/authorize";
import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { writeAudit } from "@/src/lib/auth/audit";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";

const schema = z.object({ finalAgreedPricePaise: z.string().regex(/^\d+$/).refine((value) => BigInt(value) > BigInt(0)) });

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await authorizeRequest(PERMISSIONS.FINANCIAL_TRANSACTIONS_CREATE);
  if (auth.response) return auth.response;
  if (auth.identity!.office_role !== "SUPER_ADMIN") return jsonError("FORBIDDEN", "Only Super Admin can set a booking final price.", 403);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("INVALID_REQUEST", "finalAgreedPricePaise must be a positive integer string.", 400);
  const { id } = await context.params;
  const admin = createSupabaseAdminClient();
  const result = await admin.from("customer_bookings").update({ final_agreed_price_paise: parsed.data.finalAgreedPricePaise }).eq("id", id).select("id,final_agreed_price_paise,booking_status,payment_status").maybeSingle();
  if (result.error) return jsonError("BOOKING_FINAL_PRICE_UPDATE_FAILED", "Unable to set booking final price.", 500);
  if (!result.data) return jsonError("NOT_FOUND", "Booking was not found.", 404);
  await writeAudit("BOOKING_FINAL_PRICE_SET", auth.identity!.auth_user_id, auth.identity!.auth_user_id, { bookingId: id, finalAgreedPricePaise: parsed.data.finalAgreedPricePaise });
  return jsonSuccess(result.data);
}
