import { connection } from "next/server";
import { redirect } from "next/navigation";
import { resolveIdentity } from "@/src/lib/auth/identity";
import { dashboards } from "./dashboards";
import { canAccessPaWorkspace, dashboardForIdentity } from "./dashboard-access";

export async function getPaDashboardConfig() {
  await connection();
  const identity = await resolveIdentity();
  if (!identity) redirect("/login");
  if (!canAccessPaWorkspace(identity)) return null;
  return dashboardForIdentity(dashboards.pa, identity);
}
