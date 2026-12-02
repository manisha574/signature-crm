import { createSupabaseServerClient } from "@/src/lib/auth/supabase";
import { consumeDistributedRateLimit } from "@/src/lib/auth/distributed-rate-limit";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";
import { writeAudit } from "@/src/lib/auth/audit";
export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  if (!(await consumeDistributedRateLimit(`recovery:${ip}`, 3, 300)))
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
  await writeAudit("PASSWORD_RECOVERY_REQUESTED", null, null, { identifierType: "email" });
  return jsonSuccess(null);
}
