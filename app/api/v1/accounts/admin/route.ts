// import { z } from "zod";
// import { authorizeRequest } from "@/src/lib/auth/authorize";
// import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
// import { writeAudit } from "@/src/lib/auth/audit";
// import { PERMISSIONS } from "@/src/config/authorization/authorization";
// import { jsonError, jsonSuccess } from "@/src/lib/http/response";
// import { generateUsername } from "@/src/lib/auth/username";
// const schema = z.object({ email: z.string().email(), displayName: z.string().min(1).max(120), password: z.string().min(8) });
// export async function POST(request: Request) { const auth = await authorizeRequest(PERMISSIONS.USERS_CREATE); if (auth.response) return auth.response; if (auth.identity!.office_role !== "SUPER_ADMIN") return jsonError("FORBIDDEN", "Only the Super Admin can create Admin accounts.", 403); const parsed = schema.safeParse(await request.json().catch(() => null)); if (!parsed.success) return jsonError("INVALID_REQUEST", "Invalid Admin account details.", 400); const admin = createSupabaseAdminClient(); const created = await admin.auth.admin.createUser({ email: parsed.data.email, password: parsed.data.password, email_confirm: true }); if (created.error || !created.data.user) return jsonError("ACCOUNT_CREATION_FAILED", "Unable to create the Admin account.", 400); const sgId = await admin.rpc("generate_sg_id"); if (sgId.error) return jsonError("IDENTITY_CREATION_FAILED", "Unable to generate the SG ID.", 500); const account = await admin.from("accounts").insert({ auth_user_id: created.data.user.id, sg_id: sgId.data, username: typeof sgId.data === "string" ? generateUsername(parsed.data.displayName, sgId.data) : null, account_type: "OFFICE", office_role: "ADMIN", account_status: "ACTIVE", display_name: parsed.data.displayName }).select("id,sg_id,username,account_type,office_role,account_status").single(); if (account.error || !account.data) return jsonError("ACCOUNT_CREATION_FAILED", "Unable to create the Admin profile.", 500); await writeAudit("ADMIN_ACCOUNT_CREATED", auth.identity!.auth_user_id, created.data.user.id, { accountId: account.data.id }); return jsonSuccess(account.data, 201); }
import { z } from "zod";
import { authorizeRequest } from "@/src/lib/auth/authorize";
import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { writeAudit } from "@/src/lib/auth/audit";
import { PERMISSIONS } from "@/src/config/authorization/authorization";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";
import { generateUsername } from "@/src/lib/auth/username";

const schema = z.object({
  email: z.string().email(),
  displayName: z.string().trim().min(1).max(120),
  password: z.string().min(8),
});

export async function POST(request: Request) {
  // 1. Authorization
  const auth = await authorizeRequest(PERMISSIONS.USERS_CREATE);

  if (auth.response) return auth.response;

  if (auth.identity!.office_role !== "SUPER_ADMIN") {
    return jsonError(
      "FORBIDDEN",
      "Only the Super Admin can create Admin accounts.",
      403
    );
  }

  // 2. Validate request
  const parsed = schema.safeParse(
    await request.json().catch(() => null)
  );

  if (!parsed.success) {
    return jsonError(
      "INVALID_REQUEST",
      "Invalid Admin account details.",
      400
    );
  }

  const admin = createSupabaseAdminClient();
  const creatorUserId = auth.identity!.auth_user_id;

  // 3. Get creator's SG ID for attribution
  const creator = await admin
    .from("accounts")
    .select("sg_id")
    .eq("auth_user_id", creatorUserId)
    .maybeSingle();

  if (creator.error) {
    return jsonError(
      "CREATOR_LOOKUP_FAILED",
      "Unable to verify the account creator.",
      500
    );
  }

  // 4. Create Supabase Auth user
  const created = await admin.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
  });

  if (created.error || !created.data.user) {
    return jsonError(
      "ACCOUNT_CREATION_FAILED",
      "Unable to create the Admin account.",
      400
    );
  }

  const authUserId = created.data.user.id;

  // Helper to clean up Auth user if profile creation fails
  const cleanupAuthUser = async () => {
    const { error } = await admin.auth.admin.deleteUser(authUserId);

    if (error) {
      console.error("Failed to clean up Admin Auth user:", error);
    }
  };

  // 5. Generate SG ID using the installed database function
  const sgId = await admin.rpc("generate_sg_id");

  if (sgId.error || typeof sgId.data !== "string" || !sgId.data) {
    await cleanupAuthUser();

    return jsonError(
      "IDENTITY_CREATION_FAILED",
      "Unable to generate the SG ID.",
      500
    );
  }

  // 6. Generate username
  const username = generateUsername(
    parsed.data.displayName,
    sgId.data
  );

  // 7. Insert Admin account with creator attribution
  const account = await admin
    .from("accounts")
    .insert({
      auth_user_id: authUserId,
      sg_id: sgId.data,
      username,
      account_type: "OFFICE",
      office_role: "ADMIN",
      account_status: "ACTIVE",
      display_name: parsed.data.displayName,
      created_by_user_id: creatorUserId,
      created_by_sg_id: creator.data?.sg_id ?? null,
    })
    .select(
      "id,sg_id,username,account_type,office_role,account_status,display_name"
    )
    .single();

  if (account.error || !account.data) {
    await cleanupAuthUser();

    console.error("Admin account insert failed:", account.error);

    return jsonError(
      "ACCOUNT_CREATION_FAILED",
      "Unable to create the Admin profile.",
      500
    );
  }

  // 8. Audit event
  try {
    await writeAudit(
      "ADMIN_ACCOUNT_CREATED",
      creatorUserId,
      authUserId,
      {
        accountId: account.data.id,
        sgId: account.data.sg_id,
      }
    );
  } catch (error) {
    // Account creation succeeded; don't delete the account because
    // an audit failure should not undo a successful creation.
    console.error("Admin creation audit failed:", error);
  }

  // 9. Return created account
  return jsonSuccess(account.data, 201);
}