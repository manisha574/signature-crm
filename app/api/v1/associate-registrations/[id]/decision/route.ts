import { z } from "zod";
import { PERMISSIONS } from "@/src/config/authorization/authorization";
import { authorizeRequest } from "@/src/lib/auth/authorize";
import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { writeAudit } from "@/src/lib/auth/audit";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";
const schema = z.object({ decision: z.enum(["APPROVED", "REJECTED"]), rejectionReason: z.string().min(1).max(500).optional() });
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await authorizeRequest(PERMISSIONS.REGISTRATIONS_APPROVE);
  if (auth.response) return auth.response;
  const body = schema.safeParse(await request.json().catch(() => null));
  if (!body.success || (body.data.decision === "REJECTED" && !body.data.rejectionReason))
    return jsonError("INVALID_REQUEST", "A valid decision and rejection reason are required.", 400);
  const { id } = await params;
  const admin = createSupabaseAdminClient();
  const existing = await admin.from("associate_registrations").select("id,applicant_auth_user_id,status,joining_method,proposed_rank,proposed_office_role").eq("id", id).maybeSingle();
  if (existing.error) return jsonError("REGISTRATION_LOOKUP_FAILED", "Unable to load the registration.", 500);
  if (!existing.data) return jsonError("NOT_FOUND", "Registration not found.", 404);
  if (existing.data.status === "APPROVED" && body.data.decision === "APPROVED") {
    const accountState = await admin.from("accounts").select("id,password_set_at,account_status").eq("auth_user_id", existing.data.applicant_auth_user_id).maybeSingle();
    if (accountState.error || !accountState.data) return jsonError("ACCOUNT_LOOKUP_FAILED", "Unable to load the applicant account.", 500);
    const accountStatus = accountState.data.password_set_at ? "ACTIVE" : "INVITED";
    const reconciled = await admin.from("accounts").update({ account_status: accountStatus }).eq("id", accountState.data.id).select("id").maybeSingle();
    if (reconciled.error) return jsonError("ACCOUNT_UPDATE_FAILED", "Unable to activate the applicant account.", 500);
    const relationship = await admin.from("associate_relationships").update({ relationship_status: "ACTIVE", activated_at: new Date().toISOString() }).eq("child_account_id", accountState.data.id);
    if (relationship.error) return jsonError("SPONSORSHIP_UPDATE_FAILED", "Unable to activate the sponsorship relationship.", 500);
    return jsonSuccess({ ...existing.data, reconciled: true });
  }
  if (existing.data.status !== "PENDING") return jsonError("ALREADY_DECIDED", "This registration has already been decided.", 409);
  const accountState = await admin.from("accounts").select("id,password_set_at").eq("auth_user_id", existing.data.applicant_auth_user_id).maybeSingle();
  if (accountState.error || !accountState.data) return jsonError("ACCOUNT_LOOKUP_FAILED", "Unable to load the applicant account.", 500);
  const update = await admin.from("associate_registrations")
    .update({ status: body.data.decision, rejection_reason: body.data.rejectionReason ?? null, decided_by_user_id: auth.identity!.auth_user_id, decided_at: new Date().toISOString() })
    .eq("id", id).eq("status", "PENDING")
    .select("id,applicant_auth_user_id,status,joining_method,proposed_rank,proposed_office_role").maybeSingle();
  if (update.error) return jsonError("DECISION_FAILED", "Unable to record the decision.", 500);
  if (!update.data) return jsonError("ALREADY_DECIDED", "This registration has already been decided.", 409);
  const nextAccountStatus = body.data.decision === "APPROVED" ? accountState.data.password_set_at ? "ACTIVE" : "INVITED" : "REJECTED";
  const account = await admin.from("accounts").update({ account_status: nextAccountStatus })
    .eq("auth_user_id", update.data.applicant_auth_user_id).select("id").maybeSingle();
  if (account.error) return jsonError("ACCOUNT_UPDATE_FAILED", "Unable to update the applicant account.", 500);
  if (account.data) {
    const relationship = await admin.from("associate_relationships").update({
      relationship_status: body.data.decision === "APPROVED" ? "ACTIVE" : "REJECTED",
      activated_at: body.data.decision === "APPROVED" ? new Date().toISOString() : null,
    }).eq("child_account_id", account.data.id);
    if (relationship.error) return jsonError("SPONSORSHIP_UPDATE_FAILED", "Unable to update the sponsorship relationship.", 500);
  }
  await writeAudit(`ASSOCIATE_REGISTRATION_${body.data.decision}`, auth.identity!.auth_user_id, update.data.applicant_auth_user_id, { registrationId: id });
  return jsonSuccess(update.data);
}
