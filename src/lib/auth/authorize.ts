import type { Permission } from "@/src/config/authorization/authorization";
import { resolveIdentity, hasPermission } from "./identity";
import { jsonError } from "@/src/lib/http/response";
export async function authorizeRequest(permission: Permission) {
  const identity = await resolveIdentity();
  if (!identity)
    return {
      identity: null,
      response: jsonError("UNAUTHORIZED", "Authentication is required.", 401),
    };
  if (!["ACTIVE", "RESTRICTED"].includes(identity.account_status))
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
  return { identity, response: null };
}
