import { PERMISSIONS } from "@/src/config/authorization/authorization";
import { resolveIdentity } from "@/src/lib/auth/identity";
import { pickDashboard } from "./dashboard-access";

export async function getCustomerDashboardContext() {
  const identity = await resolveIdentity();
  if (!identity) return null;
  const role = pickDashboard(identity);
  if (role !== "admin" && role !== "super-admin") return null;
  if (!identity.permissions.includes(PERMISSIONS.CUSTOMERS_VIEW)) return null;
  return { identity, role };
}
