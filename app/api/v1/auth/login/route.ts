import { createSupabaseServerClient } from "@/src/lib/auth/supabase";
import { checkRateLimit } from "@/src/lib/auth/rate-limit";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";
import { writeAudit } from "@/src/lib/auth/audit";
export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  if (!checkRateLimit(`login:${ip}`, 5))
    return jsonError("RATE_LIMITED", "Too many authentication attempts.", 429);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("INVALID_REQUEST", "Invalid request body.", 400);
  }
  const { identifier, password } = (body ?? {}) as {
    identifier?: unknown;
    password?: unknown;
  };
  if (
    typeof identifier !== "string" ||
    typeof password !== "string" ||
    !identifier ||
    !password
  )
    return jsonError("INVALID_REQUEST", "Credentials are required.", 400);
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: identifier,
    password,
  });
  if (error || !data.session)
    return jsonError("INVALID_CREDENTIALS", "Invalid credentials.", 401);
  await writeAudit("LOGIN_SUCCESS", data.user.id, data.user.id, { identifierType: "email" });
  return jsonSuccess({
    userId: data.user.id,
    expiresAt: data.session.expires_at ?? null,
  });
}
