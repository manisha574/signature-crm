import { createSupabaseServerClient } from "@/src/lib/auth/supabase";
import { jsonSuccess } from "@/src/lib/http/response";
import { writeAudit } from "@/src/lib/auth/audit";
export async function POST() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) await writeAudit("LOGOUT", user.id, user.id);
  await supabase.auth.signOut();
  return jsonSuccess(null);
}
