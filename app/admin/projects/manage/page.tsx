import DashboardShell from "../../../components/DashboardShell";
import NoAccess from "../../../components/NoAccess";
import { ManageProjectsPage } from "../../../components/admin/RealEstateModules";
import { dashboards } from "../../../lib/dashboards";
import { getRealEstateDashboardContext } from "../../../lib/real-estate-access";

export const instant = false;

export default async function ManageProjectsRoute() {
  const context = await getRealEstateDashboardContext();
  if (!context) return <NoAccess />;
  return <DashboardShell config={dashboards[context.role]}><ManageProjectsPage /></DashboardShell>;
}
