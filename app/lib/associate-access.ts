import { connection } from "next/server";
import { redirect } from "next/navigation";
import { resolveIdentity } from "@/src/lib/auth/identity";
import { dashboards } from "./dashboards";
import { pickDashboard } from "./dashboard-access";

export async function getAssociateCreationDashboardConfig() {
  await connection();
  const identity = await resolveIdentity();
  if (!identity) redirect("/login");

  const role = pickDashboard(identity);
  if (role !== "admin" && role !== "super-admin") return null;
  return dashboards[role];
}
