import { connection } from "next/server";
import { redirect } from "next/navigation";
import { resolveIdentity } from "@/src/lib/auth/identity";
import { canCreateAssociate, effectiveRole } from "@/src/config/authorization/authorization";
import { dashboards } from "./dashboards";
import { pickDashboard } from "./dashboard-access";
import { mockAssociateRanks } from "./associate-form-data";

async function getAssociateCreationContext() {
  await connection();
  const identity = await resolveIdentity();
  if (!identity) redirect("/login");

  const dashboardRole = pickDashboard(identity);
  if (!dashboardRole) return null;
  const creatorRole = effectiveRole(identity);
  const isOfficeAdmin = dashboardRole === "admin" || dashboardRole === "super-admin";
  const rankOptions = identity.account_type === "ASSOCIATE"
    ? mockAssociateRanks.filter((rank) => rank.value !== "IN_OFFICE_ASSOCIATE" && creatorRole && canCreateAssociate(creatorRole, rank.value as Parameters<typeof canCreateAssociate>[1]))
    : [];
  if (!isOfficeAdmin && rankOptions.length === 0) return null;

  return {
    config: dashboards[dashboardRole],
    identity,
    rankOptions: isOfficeAdmin ? mockAssociateRanks : rankOptions,
    canCreateInOfficeAssociate: isOfficeAdmin,
    sponsor: isOfficeAdmin ? null : {
      name: identity.display_name ?? "Associate",
      id: identity.sg_id ?? "—",
    },
  };
}

export async function getAssociateCreatorContext() {
  return getAssociateCreationContext();
}

export async function getAssociateCreationDashboardConfig() {
  const context = await getAssociateCreationContext();
  if (!context || (context.config.role !== "admin" && context.config.role !== "super-admin")) return null;
  return context.config;
}
