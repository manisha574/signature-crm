import { z } from "zod";
import { PERMISSIONS } from "@/src/config/authorization/authorization";
import { authorizeRequest } from "@/src/lib/auth/authorize";
import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { writeAudit } from "@/src/lib/auth/audit";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";

const schema = z.object({ associateAccountId: z.string().uuid(), periodStart: z.string().date(), periodEnd: z.string().date() });

export async function POST(request: Request) {
  const auth = await authorizeRequest(PERMISSIONS.COMMISSION_STATEMENTS_MANAGE);
  if (auth.response) return auth.response;
  if (!auth.identity!.office_role || !["ADMIN", "SUPER_ADMIN"].includes(auth.identity!.office_role)) return jsonError("FORBIDDEN", "Only authorized office users can generate statements.", 403);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("INVALID_REQUEST", "Invalid statement period or associate.", 400);
  const admin = createSupabaseAdminClient();
  const created = await admin.from("commission_statements").insert({ associate_account_id: parsed.data.associateAccountId, period_start: parsed.data.periodStart, period_end: parsed.data.periodEnd, created_by_user_id: auth.identity!.auth_user_id }).select("id,associate_account_id,period_start,period_end,status,created_at").single();
  if (created.error) return jsonError(created.error.code === "23505" ? "STATEMENT_EXISTS" : "STATEMENT_CREATE_FAILED", "Unable to create commission statement.", created.error.code === "23505" ? 409 : 500);
  const entitlements = await admin.from("commission_entitlements").select("id,amount_paise,commission_calculations!inner(calculated_at)").eq("beneficiary_account_id", parsed.data.associateAccountId).gte("commission_calculations.calculated_at", `${parsed.data.periodStart}T00:00:00.000Z`).lte("commission_calculations.calculated_at", `${parsed.data.periodEnd}T23:59:59.999Z`);
  if (entitlements.error) return jsonError("STATEMENT_ITEMS_FAILED", "Statement was created but entries could not be loaded.", 500);
  if (entitlements.data?.length) {
    const items = await admin.from("commission_statement_items").insert(entitlements.data.map((item) => ({ statement_id: created.data.id, entitlement_id: item.id, amount_paise: item.amount_paise })));
    if (items.error) return jsonError("STATEMENT_ITEMS_FAILED", "Unable to create statement entries.", 500);
  }
  await writeAudit("COMMISSION_STATEMENT_GENERATED", auth.identity!.auth_user_id, auth.identity!.auth_user_id, { statementId: created.data.id, associateAccountId: parsed.data.associateAccountId });
  return jsonSuccess({ ...created.data, entryCount: entitlements.data?.length ?? 0 }, 201);
}
