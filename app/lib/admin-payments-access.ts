import { connection } from "next/server";
import { redirect } from "next/navigation";
import { resolveIdentity } from "@/src/lib/auth/identity";
import { dashboardForIdentity, pickDashboard } from "./dashboard-access";
import { dashboards } from "./dashboards";
import { PERMISSIONS } from "@/src/config/authorization/authorization";
import type { Identity } from "@/src/lib/auth/types";

export function paymentsDashboardAccessForIdentity(identity: Identity) {
  const dashboard = pickDashboard(identity);
  if ((dashboard !== "admin" && dashboard !== "super-admin") || !identity.permissions.includes(PERMISSIONS.PAYMENTS_VIEW)) return null;

  return dashboardForIdentity(dashboards[dashboard], identity);
}

export async function getPaymentsDashboardAccess() {
  await connection();
  const identity = await resolveIdentity();
  if (!identity) redirect("/login");
  return paymentsDashboardAccessForIdentity(identity);
}
