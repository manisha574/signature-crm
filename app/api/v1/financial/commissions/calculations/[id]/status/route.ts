import { z } from "zod";
import { PERMISSIONS } from "@/src/config/authorization/authorization";
import { authorizeRequest } from "@/src/lib/auth/authorize";
import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { writeAudit } from "@/src/lib/auth/audit";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";

const schema = z.object({ status: z.enum(["VERIFIED", "REJECTED"]), rejectionReason: z.string().trim().min(1).max(500).optional() }).superRefine((value, context) => { if (value.status === "REJECTED" && !value.rejectionReason) context.addIssue({ code: "custom", path: ["rejectionReason"], message: "Rejection reason is required." }); });

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await authorizeRequest(PERMISSIONS.COMMISSIONS_CALCULATE);
  if (auth.response) return auth.response;
  if (auth.identity!.office_role !== "SUPER_ADMIN") return jsonError("FORBIDDEN", "Only Super Admin can verify commission calculations.", 403);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("INVALID_REQUEST", "Invalid commission status request.", 400);
  const { id } = await context.params;
  const admin = createSupabaseAdminClient();
  const current = await admin.from("commission_calculations").select("id,status").eq("id", id).maybeSingle();
  if (current.error) return jsonError("COMMISSION_LOOKUP_FAILED", "Unable to load commission calculation.", 500);
  if (!current.data) return jsonError("NOT_FOUND", "Commission calculation was not found.", 404);
  if (current.data.status !== "GENERATED") return jsonError("INVALID_STATUS_TRANSITION", "Only generated calculations can be verified or rejected.", 409);
  const update = { status: parsed.data.status, verified_by_user_id: auth.identity!.auth_user_id, verified_at: new Date().toISOString(), rejection_reason: parsed.data.status === "REJECTED" ? parsed.data.rejectionReason : null };
  const result = await admin.from("commission_calculations").update(update).eq("id", id).eq("status", "GENERATED").select("id,booking_id,status,verified_by_user_id,verified_at,rejection_reason").maybeSingle();
  if (result.error) return jsonError("COMMISSION_STATUS_UPDATE_FAILED", "Unable to update commission status.", 500);
  if (!result.data) return jsonError("INVALID_STATUS_TRANSITION", "The calculation status changed before this request completed.", 409);
  await writeAudit(`COMMISSION_CALCULATION_${parsed.data.status}`, auth.identity!.auth_user_id, auth.identity!.auth_user_id, { calculationId: id, rejectionReason: parsed.data.rejectionReason ?? null });
  return jsonSuccess(result.data);
}
