import { createSupabaseServerClient } from "@/src/lib/auth/supabase";
import { jsonSuccess } from "@/src/lib/http/response";
export async function POST() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  return jsonSuccess(null);
}
