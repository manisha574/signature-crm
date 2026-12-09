import { z } from "zod";
import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";
import { resolveIdentity } from "@/src/lib/auth/identity";

const dateSchema = z.string().date();

export async function GET(request: Request, context: { params: Promise<{ accountId: string }> }) {
  const identity = await resolveIdentity();
  if (!identity) return jsonError("UNAUTHORIZED", "Authentication is required.", 401);
  if (!["ACTIVE", "RESTRICTED"].includes(identity.account_status)) return jsonError("FORBIDDEN", "This account cannot access the application.", 403);
  const { accountId } = await context.params;
  if (identity.office_role !== "SUPER_ADMIN" && identity.id !== accountId) return jsonError("FORBIDDEN", "You can only view your own commission statement.", 403);
  const params = new URL(request.url).searchParams;
  const now = new Date();
  const defaultFrom = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
  const from = params.get("from") ?? defaultFrom.slice(0, 10);
  const to = params.get("to") ?? now.toISOString().slice(0, 10);
  if (!dateSchema.safeParse(from).success || !dateSchema.safeParse(to).success) return jsonError("INVALID_REQUEST", "from and to must be YYYY-MM-DD dates.", 400);
  const admin = createSupabaseAdminClient();
  const entitlements = await admin.from("commission_entitlements").select("id,commission_type,beneficiary_rank,rate_bps,amount_paise,status,calculation_id,commission_calculations!inner(booking_id,commission_base_paise,configuration_version,formula_version,calculated_at)").eq("beneficiary_account_id", accountId).gte("commission_calculations.calculated_at", `${from}T00:00:00.000Z`).lte("commission_calculations.calculated_at", `${to}T23:59:59.999Z`).order("calculation_id", { ascending: false });
  if (entitlements.error) return jsonError("STATEMENT_LOOKUP_FAILED", "Unable to load commission statement.", 500);
  const total = (entitlements.data ?? []).reduce((sum, item) => sum + Number(item.amount_paise), 0);
  return jsonSuccess({ accountId, period: { from, to }, totals: { amountPaise: total, entryCount: entitlements.data?.length ?? 0 }, entries: entitlements.data ?? [] });
}
