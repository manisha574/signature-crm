import { createSupabaseServerClient } from "@/src/lib/auth/supabase";
import { checkRateLimit } from "@/src/lib/auth/rate-limit";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";
export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  if (!checkRateLimit(`recovery:${ip}`, 3, 300_000))
    return jsonError("RATE_LIMITED", "Too many recovery requests.", 429);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("INVALID_REQUEST", "Invalid request body.", 400);
  }
  const email = (body as { email?: unknown } | null)?.email;
  if (typeof email !== "string" || !email)
    return jsonError("INVALID_REQUEST", "A valid identifier is required.", 400);
  const supabase = await createSupabaseServerClient();
  await supabase.auth.resetPasswordForEmail(email);
  return jsonSuccess(null);
}
