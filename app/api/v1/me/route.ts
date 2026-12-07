import { jsonError, jsonSuccess } from "@/src/lib/http/response";
import { resolveIdentity } from "@/src/lib/auth/identity";
import { pendingPermissionsAllowed, restrictedPermissionsAllowed } from "@/src/lib/auth/joining";
export async function GET() {
  const identity = await resolveIdentity();
  if (!identity)
    return jsonError("UNAUTHORIZED", "Authentication is required.", 401);
  if (!["ACTIVE", "RESTRICTED", "PENDING_APPROVAL"].includes(identity.account_status))
    return jsonError(
      "FORBIDDEN",
      "This account cannot access the application.",
      403,
    );
  return jsonSuccess({ ...identity, permissions: [...identity.permissions].filter((permission) => identity.account_status === "ACTIVE" || (identity.account_status === "RESTRICTED" ? restrictedPermissionsAllowed(permission) : pendingPermissionsAllowed(permission)) ) });
}
