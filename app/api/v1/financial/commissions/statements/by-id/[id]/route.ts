import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";
import { resolveIdentity } from "@/src/lib/auth/identity";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const identity = await resolveIdentity();
  if (!identity) return jsonError("UNAUTHORIZED", "Authentication is required.", 401);
  const { id } = await context.params;
  const admin = createSupabaseAdminClient();
  const statement = await admin.from("commission_statements").select("id,associate_account_id,period_start,period_end,status,verified_by_user_id,approved_by_user_id,verified_at,approved_at,rejection_reason,created_at").eq("id", id).maybeSingle();
  if (statement.error) return jsonError("STATEMENT_LOOKUP_FAILED", "Unable to load statement.", 500);
  if (!statement.data) return jsonError("NOT_FOUND", "Statement was not found.", 404);
  if (identity.office_role !== "SUPER_ADMIN" && identity.id !== statement.data.associate_account_id) return jsonError("FORBIDDEN", "You can only view your own statement.", 403);
  const items = await admin.from("commission_statement_items").select("id,entitlement_id,amount_paise,commission_entitlements!inner(commission_type,beneficiary_rank,rate_bps,status,calculation_id,commission_calculations!inner(booking_id,commission_base_paise,configuration_version,formula_version,calculated_at))").eq("statement_id", id);
  if (items.error) return jsonError("STATEMENT_ITEMS_LOOKUP_FAILED", "Unable to load statement items.", 500);
  const total = (items.data ?? []).reduce((sum, item) => sum + Number(item.amount_paise), 0);
  return jsonSuccess({ ...statement.data, totals: { amountPaise: total, entryCount: items.data?.length ?? 0 }, items: items.data ?? [] });
}
