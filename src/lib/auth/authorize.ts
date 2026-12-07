import type { Permission } from "@/src/config/authorization/authorization";
import { resolveIdentity, hasPermission } from "./identity";
import { jsonError } from "@/src/lib/http/response";
import { pendingPermissionsAllowed, restrictedPermissionsAllowed } from "./joining";
export async function authorizeRequest(permission: Permission) {
  const identity = await resolveIdentity();
  if (!identity)
    return {
      identity: null,
      response: jsonError("UNAUTHORIZED", "Authentication is required.", 401),
    };
  if (!["ACTIVE", "RESTRICTED", "PENDING_APPROVAL"].includes(identity.account_status))
    return {
      identity: null,
      response: jsonError(
        "FORBIDDEN",
        "This account cannot access the application.",
        403,
      ),
    };
  if (!hasPermission(identity, permission))
    return {
      identity: null,
      response: jsonError(
        "FORBIDDEN",
        "You do not have permission to perform this action.",
        403,
      ),
    };
  if (identity.account_status === "RESTRICTED" && !restrictedPermissionsAllowed(permission))
    return { identity: null, response: jsonError("RESTRICTED_ACCESS", "Complete the joining requirement to unlock this feature.", 403) };
  if (identity.account_status === "PENDING_APPROVAL" && !pendingPermissionsAllowed(permission))
    return { identity: null, response: jsonError("PENDING_APPROVAL", "Your registration is awaiting Admin approval.", 403) };
  return { identity, response: null };
}
