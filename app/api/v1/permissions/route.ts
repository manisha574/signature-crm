import { jsonSuccess } from "@/src/lib/http/response";
import { authorizeRequest } from "@/src/lib/auth/authorize";
import {
  PAGE_REGISTRY,
  API_PERMISSION_REGISTRY,
} from "@/src/config/authorization/authorization";
import { pendingPermissionsAllowed, restrictedPermissionsAllowed } from "@/src/lib/auth/joining";
export async function GET() {
  const result = await authorizeRequest("dashboard.view");
  if (result.response) return result.response;
  return jsonSuccess({
    pages: PAGE_REGISTRY,
    api: API_PERMISSION_REGISTRY,
    permissions: [...result.identity!.permissions].filter((permission) => result.identity!.account_status === "ACTIVE" || (result.identity!.account_status === "RESTRICTED" ? restrictedPermissionsAllowed(permission) : pendingPermissionsAllowed(permission))),
  });
}
