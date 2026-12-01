import { PERMISSIONS } from "@/src/config/authorization/authorization";
import { authorizeRequest } from "@/src/lib/auth/authorize";
import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";

const accountFields = "id,sg_id,username,display_name,account_type,associate_rank,account_status";

export async function GET() {
  const auth = await authorizeRequest(PERMISSIONS.ASSOCIATES_VIEW_DOWNLINE);
  if (auth.response) return auth.response;
  const admin = createSupabaseAdminClient();
  const accountId = auth.identity!.id;
  const [parentResult, childrenResult] = await Promise.all([
    admin.from("associate_relationships").select("parent_account_id").eq("child_account_id", accountId).eq("relationship_status", "ACTIVE").maybeSingle(),
    admin.from("associate_relationships").select("child_account_id").eq("parent_account_id", accountId).eq("relationship_status", "ACTIVE").order("created_at", { ascending: true }),
  ]);
  if (parentResult.error || childrenResult.error) return jsonError("RELATIONSHIP_LOOKUP_FAILED", "Unable to load sponsorship relationships.", 500);
  const ids = [parentResult.data?.parent_account_id, ...(childrenResult.data ?? []).map((row) => row.child_account_id)].filter(Boolean) as string[];
  if (!ids.length) return jsonSuccess({ parent: null, children: [] });
  const accounts = await admin.from("accounts").select(accountFields).in("id", ids);
  if (accounts.error) return jsonError("ACCOUNT_LOOKUP_FAILED", "Unable to load relationship accounts.", 500);
  const byId = new Map((accounts.data ?? []).map((account) => [account.id, account]));
  return jsonSuccess({
    parent: parentResult.data ? byId.get(parentResult.data.parent_account_id) ?? null : null,
    children: (childrenResult.data ?? []).map((row) => byId.get(row.child_account_id)).filter(Boolean),
  });
}
