import { createSupabaseServerClient } from "@/src/lib/auth/supabase";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";
export async function GET() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session)
    return jsonError("UNAUTHORIZED", "Authentication is required.", 401);
  return jsonSuccess({
    expiresAt: data.session.expires_at ?? null,
    userId: data.session.user.id,
  });
}
