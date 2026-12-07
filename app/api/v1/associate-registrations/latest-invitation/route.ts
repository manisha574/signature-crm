import { PERMISSIONS, effectiveRole } from "@/src/config/authorization/authorization";
import { authorizeRequest } from "@/src/lib/auth/authorize";
import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { decryptInvitationToken } from "@/src/lib/auth/token";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await authorizeRequest(PERMISSIONS.REGISTRATIONS_VIEW);
  if (auth.response) return auth.response;
  const role = effectiveRole(auth.identity!);
  if (role !== "ADMIN" && role !== "SUPER_ADMIN") {
    return jsonError("FORBIDDEN", "Only Admin and Super Admin can view Associate invitations.", 403);
  }

  const admin = createSupabaseAdminClient();
  const registrations = await admin.from("associate_registrations")
    .select("id,applicant_auth_user_id,created_at")
    .eq("status", "APPROVED").order("created_at", { ascending: false }).limit(100);
  if (registrations.error) return jsonError("INVITATION_LOOKUP_FAILED", "Unable to load the latest Associate invitation.", 500);
  if (!registrations.data?.length) return jsonSuccess({ status: "NOT_AVAILABLE" as const });

  const authUserIds = [...new Set(registrations.data.map((item) => item.applicant_auth_user_id))];
  const accounts = await admin.from("accounts")
    .select("id,auth_user_id,sg_id,username,display_name,account_status")
    .in("auth_user_id", authUserIds);
  if (accounts.error) return jsonError("INVITATION_LOOKUP_FAILED", "Unable to load the latest Associate invitation.", 500);

  const accountByAuthId = new Map((accounts.data ?? []).map((account) => [account.auth_user_id, account]));
  const eligible = registrations.data.flatMap((registration) => {
    const account = accountByAuthId.get(registration.applicant_auth_user_id);
    return account?.account_status === "INVITED" ? [{ registration, account }] : [];
  });
  if (!eligible.length) return jsonSuccess({ status: "NOT_AVAILABLE" as const });

  const accountIds = eligible.map(({ account }) => account.id);
  const invitations = await admin.from("invitations")
    .select("id,account_id,token_ciphertext,expires_at,created_at")
    .in("account_id", accountIds).is("used_at", null).is("revoked_at", null)
    .order("created_at", { ascending: false }).limit(100);
  if (invitations.error) return jsonError("INVITATION_LOOKUP_FAILED", "Unable to load the latest Associate invitation.", 500);

  const now = Date.now();
  const activeInvitation = (invitations.data ?? []).find((item) => Date.parse(item.expires_at) > now);
  if (!activeInvitation) return jsonSuccess({ status: "NOT_AVAILABLE" as const });
  const match = eligible.find(({ account }) => account.id === activeInvitation.account_id);
  if (!match) return jsonSuccess({ status: "NOT_AVAILABLE" as const });
  const details = {
    registrationId: match.registration.id,
    expiresAt: activeInvitation.expires_at,
    account: { display_name: match.account.display_name, sg_id: match.account.sg_id, username: match.account.username },
  };
  if (!activeInvitation.token_ciphertext) {
    return jsonSuccess({ status: "RECOVERY_REQUIRED" as const, ...details });
  }

  try {
    return jsonSuccess({
      status: "READY" as const,
      ...details,
      invitationToken: decryptInvitationToken(activeInvitation.token_ciphertext),
    });
  } catch {
    return jsonError("INVITATION_LOOKUP_FAILED", "Unable to recover the latest Associate invitation.", 500);
  }
}
