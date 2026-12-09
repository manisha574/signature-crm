import { z } from "zod";
import { PERMISSIONS } from "@/src/config/authorization/authorization";
import { authorizeRequest } from "@/src/lib/auth/authorize";
import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { writeAudit } from "@/src/lib/auth/audit";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";

const schema = z.object({ status: z.enum(["VERIFIED", "APPROVED", "REJECTED"]), rejectionReason: z.string().trim().min(1).max(500).optional() }).superRefine((value, context) => { if (value.status === "REJECTED" && !value.rejectionReason) context.addIssue({ code: "custom", path: ["rejectionReason"], message: "Rejection reason is required." }); });

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await authorizeRequest(PERMISSIONS.COMMISSION_STATEMENTS_MANAGE);
  if (auth.response) return auth.response;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("INVALID_REQUEST", "Invalid statement status request.", 400);
  const { id } = await context.params;
  const isSuperAdmin = auth.identity!.office_role === "SUPER_ADMIN";
  const isAdmin = auth.identity!.office_role === "ADMIN";
  if (!isSuperAdmin && !isAdmin) return jsonError("FORBIDDEN", "Only Accounts Admin or Super Admin can manage statements.", 403);
  if (!isSuperAdmin && parsed.data.status !== "VERIFIED" && parsed.data.status !== "REJECTED") return jsonError("FORBIDDEN", "Only Super Admin can approve statements.", 403);
  const allowedFrom = parsed.data.status === "VERIFIED" || parsed.data.status === "REJECTED" ? "GENERATED" : "VERIFIED";
  const admin = createSupabaseAdminClient();
  const update = parsed.data.status === "VERIFIED" ? { status: "VERIFIED", verified_by_user_id: auth.identity!.auth_user_id, verified_at: new Date().toISOString() } : parsed.data.status === "APPROVED" ? { status: "LOCKED", approved_by_user_id: auth.identity!.auth_user_id, approved_at: new Date().toISOString() } : { status: "REJECTED", rejection_reason: parsed.data.rejectionReason };
  const result = await admin.from("commission_statements").update(update).eq("id", id).eq("status", allowedFrom).select("id,associate_account_id,period_start,period_end,status,verified_by_user_id,approved_by_user_id,verified_at,approved_at,rejection_reason").maybeSingle();
  if (result.error) return jsonError("STATEMENT_STATUS_UPDATE_FAILED", "Unable to update statement status.", 500);
  if (!result.data) return jsonError("INVALID_STATUS_TRANSITION", "Statement status changed or transition is invalid.", 409);
  await writeAudit(`COMMISSION_STATEMENT_${parsed.data.status}`, auth.identity!.auth_user_id, auth.identity!.auth_user_id, { statementId: id });
  return jsonSuccess(result.data);
}
