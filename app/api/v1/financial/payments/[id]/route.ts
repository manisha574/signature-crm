import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { authorizeRequest } from "@/src/lib/auth/authorize";
import { PERMISSIONS } from "@/src/config/authorization/authorization";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";

export async function GET(_request: Request, context: { params: Promise<unknown> }) {
  const auth = await authorizeRequest(PERMISSIONS.PAYMENTS_VIEW);
  if (auth.response) return auth.response;
  if (!auth.identity!.office_role || !["ADMIN", "SUPER_ADMIN"].includes(auth.identity!.office_role)) return jsonError("FORBIDDEN", "Payment proof is restricted to authorized office users.", 403);
  const { id } = await context.params as { id: string };
  const { data, error } = await createSupabaseAdminClient().from("customer_payments").select("*").eq("id", id).maybeSingle();
  if (error) return jsonError("PAYMENT_LOOKUP_FAILED", "Unable to load payment.", 500);
  if (!data) return jsonError("NOT_FOUND", "Payment was not found.", 404);
  return jsonSuccess(data);
}
