import { connection } from "next/server";
import { redirect } from "next/navigation";
import { resolveIdentity } from "@/src/lib/auth/identity";
import { dashboards } from "./dashboards";
import { pickDashboard } from "./dashboard-access";

export async function getSuperAdminDashboardConfig() {
  await connection();

  const identity = await resolveIdentity();
  if (!identity) redirect("/login");

  if (pickDashboard(identity) !== "super-admin") return null;

  return dashboards["super-admin"];
}
