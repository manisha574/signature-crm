// import { createSupabaseServerClient } from "@/src/lib/auth/supabase";
// import { consumeDistributedRateLimit } from "@/src/lib/auth/distributed-rate-limit";
// import { jsonError, jsonSuccess } from "@/src/lib/http/response";
// import { writeAudit } from "@/src/lib/auth/audit";
// import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
// export async function POST(request: Request) {
//   const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
//   if (!(await consumeDistributedRateLimit(`login:${ip}`, 5, 60)))
//     return jsonError("RATE_LIMITED", "Too many authentication attempts.", 429);
//   let body: unknown;
//   try {
//     body = await request.json();
//   } catch {
//     return jsonError("INVALID_REQUEST", "Invalid request body.", 400);
//   }
//   const { identifier, password } = (body ?? {}) as {
//     identifier?: unknown;
//     password?: unknown;
//   };
//   if (
//     typeof identifier !== "string" ||
//     typeof password !== "string" ||
//     !identifier ||
//     !password
//   )
//     return jsonError("INVALID_REQUEST", "Credentials are required.", 400);
//   const supabase = await createSupabaseServerClient();
//   let loginEmail = identifier;
//   if (!identifier.includes("@")) {
//     const admin = createSupabaseAdminClient();
//     const account = await admin.from("accounts").select("auth_user_id,office_role").ilike("username", identifier).maybeSingle();
//     if (!account.data || account.data.office_role === "SUPER_ADMIN") return jsonError("INVALID_CREDENTIALS", "Invalid credentials.", 401);
//     const authUser = await admin.auth.admin.getUserById(account.data.auth_user_id);
//     if (authUser.error || !authUser.data.user.email) return jsonError("INVALID_CREDENTIALS", "Invalid credentials.", 401);
//     loginEmail = authUser.data.user.email;
//   }
//   const { data, error } = await supabase.auth.signInWithPassword({
//     email: loginEmail,
//     password,
//   });
//   if (error || !data.session)
//     return jsonError("INVALID_CREDENTIALS", "Invalid credentials.", 401);
//   await writeAudit("LOGIN_SUCCESS", data.user.id, data.user.id, { identifierType: identifier.includes("@") ? "email" : "username" });
//   return jsonSuccess({
//     userId: data.user.id,
//     expiresAt: data.session.expires_at ?? null,
//   });
// }

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { consumeDistributedRateLimit } from "@/src/lib/auth/distributed-rate-limit";
import { jsonError } from "@/src/lib/http/response";
import { writeAudit } from "@/src/lib/auth/audit";

function env(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }
  return value;
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";

  if (!(await consumeDistributedRateLimit(`login:${ip}`, 5, 60))) {
    return jsonError("RATE_LIMITED", "Too many authentication attempts.", 429);
  }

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
    !identifier.trim() ||
    !password
  ) {
    return jsonError("INVALID_REQUEST", "Credentials are required.", 400);
  }

  const cookieStore = await cookies();

  const supabase = createServerClient(
    env("NEXT_PUBLIC_SUPABASE_URL"),
    env("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        },
      },
    },
  );

  let loginEmail = identifier.trim();

  if (!loginEmail.includes("@")) {
    const admin = createSupabaseAdminClient();

    const { data: account, error: accountError } = await admin
      .from("accounts")
      .select("auth_user_id,office_role")
      .ilike("username", loginEmail)
      .maybeSingle();

    if (
      accountError ||
      !account ||
      account.office_role === "SUPER_ADMIN"
    ) {
      return jsonError("INVALID_CREDENTIALS", "Invalid credentials.", 401);
    }

    const { data: authUser, error: authUserError } =
      await admin.auth.admin.getUserById(account.auth_user_id);

    if (authUserError || !authUser.user?.email) {
      return jsonError("INVALID_CREDENTIALS", "Invalid credentials.", 401);
    }

    loginEmail = authUser.user.email;
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: loginEmail,
    password,
  });

  if (error || !data.session) {
    return jsonError("INVALID_CREDENTIALS", "Invalid credentials.", 401);
  }

  await writeAudit("LOGIN_SUCCESS", data.user.id, data.user.id, {
    identifierType: identifier.includes("@") ? "email" : "username",
  });

  return Response.json(
    {
      success: true,
      data: {
        userId: data.user.id,
        expiresAt: data.session.expires_at ?? null,
      },
      error: null,
      meta: {},
    },
    { status: 200 },
  );
}
