import { z } from "zod";
import { PERMISSIONS } from "@/src/config/authorization/authorization";
import { authorizeRequest } from "@/src/lib/auth/authorize";
import { writeAudit } from "@/src/lib/auth/audit";
import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { generateUsername } from "@/src/lib/auth/username";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";

const schema = z.object({
  email: z.string().email(),
  displayName: z.string().trim().min(1).max(120),
  password: z.string().min(8).max(128),
});

export async function POST(request: Request) {
  const auth = await authorizeRequest(PERMISSIONS.USERS_CREATE);
  if (auth.response) return auth.response;

  if (auth.identity!.office_role !== "SUPER_ADMIN") {
    return jsonError("FORBIDDEN", "Only the Super Admin can create an In-Office Associate account.", 403);
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("INVALID_REQUEST", "Invalid In-Office Associate account details.", 400);

  const admin = createSupabaseAdminClient();
  const creatorUserId = auth.identity!.auth_user_id;
  const creator = await admin.from("accounts").select("sg_id").eq("auth_user_id", creatorUserId).maybeSingle();
  if (creator.error) return jsonError("CREATOR_LOOKUP_FAILED", "Unable to verify the account creator.", 500);

  const created = await admin.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
  });
  if (created.error || !created.data.user) return jsonError("ACCOUNT_CREATION_FAILED", "Unable to create the In-Office Associate account.", 400);

  const authUserId = created.data.user.id;
  const cleanupAuthUser = async () => {
    await admin.auth.admin.deleteUser(authUserId);
  };

  const sgId = await admin.rpc("generate_sg_id");
  if (sgId.error || typeof sgId.data !== "string" || !sgId.data) {
    await cleanupAuthUser();
    return jsonError("IDENTITY_CREATION_FAILED", "Unable to generate the SG ID.", 500);
  }

  const account = await admin.from("accounts").insert({
    auth_user_id: authUserId,
    sg_id: sgId.data,
    username: generateUsername(parsed.data.displayName, sgId.data),
    account_type: "OFFICE",
    office_role: "IN_OFFICE_ASSOCIATE",
    account_status: "ACTIVE",
    display_name: parsed.data.displayName,
    created_by_user_id: creatorUserId,
    created_by_sg_id: creator.data?.sg_id ?? null,
  }).select("id,sg_id,username,account_type,office_role,account_status,display_name").single();

  if (account.error || !account.data) {
    await cleanupAuthUser();
    return jsonError("ACCOUNT_CREATION_FAILED", "Unable to create the In-Office Associate profile.", 500);
  }

  await writeAudit("IN_OFFICE_ASSOCIATE_CREATED", creatorUserId, authUserId, {
    accountId: account.data.id,
    sgId: account.data.sg_id,
  });

  return jsonSuccess(account.data, 201);
}
