import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { consumeDistributedRateLimit } from "@/src/lib/auth/distributed-rate-limit";
import { writeAudit } from "@/src/lib/auth/audit";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";

function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  if (!(await consumeDistributedRateLimit(`login:${ip}`, 5, 60))) return jsonError("RATE_LIMITED", "Too many authentication attempts.", 429);

  const body = await request.json().catch(() => null) as { identifier?: unknown; password?: unknown } | null;
  if (typeof body?.identifier !== "string" || typeof body.password !== "string" || !body.identifier.trim() || !body.password) return jsonError("INVALID_REQUEST", "Credentials are required.", 400);

  const cookieStore = await cookies();
  const supabase = createServerClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"), {
    cookies: { getAll: () => cookieStore.getAll(), setAll: values => values.forEach(({ name, value, options }) => cookieStore.set(name, value, options)) },
  });

  const identifier = body.identifier.trim();
  let loginEmail = identifier;
  const admin = createSupabaseAdminClient();
  if (!identifier.includes("@")) {
    const bySgId = await admin.from("accounts").select("auth_user_id,office_role,account_status").eq("sg_id", identifier.toUpperCase()).maybeSingle();
    const lookup = bySgId.data ? bySgId : await admin.from("accounts").select("auth_user_id,office_role,account_status").ilike("username", identifier).maybeSingle();
    if (bySgId.error || lookup.error || !lookup.data || !["ACTIVE", "RESTRICTED", "PENDING_APPROVAL"].includes(lookup.data.account_status)) return jsonError("INVALID_CREDENTIALS", "Invalid credentials.", 401);
    const authUser = await admin.auth.admin.getUserById(lookup.data.auth_user_id);
    if (authUser.error || !authUser.data.user.email) return jsonError("INVALID_CREDENTIALS", "Invalid credentials.", 401);
    loginEmail = authUser.data.user.email;
  }

  const { data, error } = await supabase.auth.signInWithPassword({ email: loginEmail, password: body.password });
  if (error || !data.session) return jsonError("INVALID_CREDENTIALS", "Invalid credentials.", 401);

  const account = await admin.from("accounts").select("account_status").eq("auth_user_id", data.user.id).maybeSingle();
  if (account.error || !account.data || !["ACTIVE", "RESTRICTED", "PENDING_APPROVAL"].includes(account.data.account_status)) {
    await supabase.auth.signOut();
    return jsonError("ACCOUNT_INACTIVE", "This account cannot access the application.", 403);
  }

  await writeAudit("LOGIN_SUCCESS", data.user.id, data.user.id, { identifierType: identifier.includes("@") ? "email" : /^SG\d+$/i.test(identifier) ? "sg_id" : "username" });
  return jsonSuccess({ userId: data.user.id, expiresAt: data.session.expires_at ?? null });
}
