import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
async function main() {
  const email = process.env.BOOTSTRAP_SUPER_ADMIN_EMAIL;
  const password = process.env.BOOTSTRAP_SUPER_ADMIN_PASSWORD;
  const displayName = process.env.BOOTSTRAP_SUPER_ADMIN_NAME ?? null;
  if (!email || !password)
    throw new Error(
      "BOOTSTRAP_SUPER_ADMIN_EMAIL and BOOTSTRAP_SUPER_ADMIN_PASSWORD are required",
    );
  const supabase = createSupabaseAdminClient();
  const { data: users, error: listError } = await supabase.auth.admin.listUsers(
    { perPage: 1000 },
  );
  if (listError) throw listError;
  const existing = users.users.find(
    (user) => user.email?.toLowerCase() === email.toLowerCase(),
  );
  const { data: created, error: createError } = existing
    ? { data: { user: existing }, error: null }
    : await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });
  if (createError || !created.user)
    throw createError ?? new Error("Unable to create Super Admin auth user");
  const { data: account, error: accountError } = await supabase
    .from("accounts")
    .upsert(
      {
        auth_user_id: created.user.id,
        account_type: "OFFICE",
        office_role: "SUPER_ADMIN",
        associate_rank: null,
        account_status: "ACTIVE",
        display_name: displayName,
      },
      { onConflict: "auth_user_id" },
    )
    .select("id")
    .single();
  if (accountError) throw accountError;
  await supabase.from("security_audit_logs").insert({
    target_user_id: created.user.id,
    event_type: "SUPER_ADMIN_BOOTSTRAP",
    metadata: { accountId: account.id },
  });
  console.log(`Super Admin ready: ${created.user.id}`);
}
main().catch((error: unknown) => {
  if (error instanceof Error) console.error(error.message);
  else if (typeof error === "object" && error !== null && "message" in error)
    console.error(String(error.message));
  else console.error("Bootstrap failed");
  process.exitCode = 1;
});
