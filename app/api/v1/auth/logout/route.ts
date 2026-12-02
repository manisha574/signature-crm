import { createSupabaseServerClient } from "@/src/lib/auth/supabase";
import { jsonSuccess, jsonError } from "@/src/lib/http/response";
import { writeAudit } from "@/src/lib/auth/audit";

export async function POST() {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Sign out even if audit logging fails.
  if (user) {
    try {
      await writeAudit("LOGOUT", user.id, user.id);
    } catch (error) {
      console.error("Logout audit failed:", error);
    }
  }

  const { error } = await supabase.auth.signOut();

  if (error) {
    console.error("Logout failed:", error);
    return jsonError("LOGOUT_FAILED", "Unable to log out.", 500);
  }

  return jsonSuccess(null);
}
