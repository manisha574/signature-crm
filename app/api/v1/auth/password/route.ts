import { createSupabaseServerClient } from "@/src/lib/auth/supabase";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";
export async function PATCH(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("INVALID_REQUEST", "Invalid request body.", 400);
  }
  const password = (body as { password?: unknown } | null)?.password;
  if (typeof password !== "string" || password.length < 8)
    return jsonError(
      "INVALID_REQUEST",
      "Password must contain at least 8 characters.",
      400,
    );
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user)
    return jsonError("UNAUTHORIZED", "Authentication is required.", 401);
  const { error } = await supabase.auth.updateUser({ password });
  if (error)
    return jsonError(
      "PASSWORD_UPDATE_FAILED",
      "Password could not be updated.",
      400,
    );
  return jsonSuccess(null);
}
