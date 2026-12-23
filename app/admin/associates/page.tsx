import DashboardShell from "../../components/DashboardShell";
import NoAccess from "../../components/NoAccess";
import { AssociateList } from "../../components/admin/AssociateManagement";
import { dashboards } from "../../lib/dashboards";
import { getRealEstateDashboardContext } from "../../lib/real-estate-access";
import { PERMISSIONS } from "@/src/config/authorization/authorization";

export const instant = false;

export default async function AssociateListRoute() {
  const context = await getRealEstateDashboardContext();
  if (!context) return <NoAccess />;
  return <DashboardShell config={dashboards[context.role]}><AssociateList canSuspend={context.identity.permissions.includes(PERMISSIONS.USERS_SUSPEND)} /></DashboardShell>;
}
