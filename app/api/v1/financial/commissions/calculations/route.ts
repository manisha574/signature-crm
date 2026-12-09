import { z } from "zod";
import { PERMISSIONS } from "@/src/config/authorization/authorization";
import { authorizeRequest } from "@/src/lib/auth/authorize";
import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { writeAudit } from "@/src/lib/auth/audit";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";

const schema = z.object({ bookingId: z.string().uuid(), configurationVersion: z.string().min(1).max(64), formulaVersion: z.string().min(1).max(64) });

export async function POST(request: Request) {
  const auth = await authorizeRequest(PERMISSIONS.COMMISSIONS_CALCULATE);
  if (auth.response) return auth.response;
  if (auth.identity!.office_role !== "SUPER_ADMIN") return jsonError("FORBIDDEN", "Only Super Admin can generate commission calculations.", 403);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("INVALID_REQUEST", "Invalid commission calculation request.", 400);
  const admin = createSupabaseAdminClient();
  const result = await admin.rpc("generate_commission_calculation", { p_booking_id: parsed.data.bookingId, p_configuration_version: parsed.data.configurationVersion, p_formula_version: parsed.data.formulaVersion, p_actor_user_id: auth.identity!.auth_user_id });
  if (result.error) {
    const code = result.error.message;
    const mapped = code.includes("COMMISSION_ALREADY_GENERATED") ? "COMMISSION_ALREADY_GENERATED" : code.includes("BOOKING_NOT_QUALIFIED") ? "BOOKING_NOT_QUALIFIED" : code.includes("FINAL_PRICE_REQUIRED") ? "FINAL_PRICE_REQUIRED" : code.includes("DIRECT_RATE_NOT_APPROVED") ? "DIRECT_RATE_NOT_APPROVED" : code.includes("INACTIVE_UPLINE_POLICY_PENDING") ? "INACTIVE_UPLINE_POLICY_PENDING" : code.includes("CONFIGURATION_NOT_ACTIVE") ? "CONFIGURATION_NOT_ACTIVE" : "COMMISSION_CALCULATION_FAILED";
    return jsonError(mapped, "Unable to generate commission calculation.", mapped === "COMMISSION_ALREADY_GENERATED" ? 409 : 400);
  }
  const calculation = await admin.from("commission_calculations").select("*,commission_entitlements(*)").eq("id", result.data).single();
  if (calculation.error) return jsonError("COMMISSION_LOOKUP_FAILED", "Commission calculation was created but could not be loaded.", 500);
  await writeAudit("COMMISSION_CALCULATION_GENERATED", auth.identity!.auth_user_id, auth.identity!.auth_user_id, { calculationId: calculation.data.id, bookingId: parsed.data.bookingId });
  return jsonSuccess(calculation.data, 201);
}
