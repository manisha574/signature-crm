import DashboardShell from "../../../components/DashboardShell";
import NoAccess from "../../../components/NoAccess";
import { AssociateDetails } from "../../../components/admin/AssociateManagement";
import { dashboards } from "../../../lib/dashboards";
import { getRealEstateDashboardContext } from "../../../lib/real-estate-access";

export const instant = false;

export default async function AssociateDetailsRoute({ params }: { params: Promise<{ id: string }> }) {
  const context = await getRealEstateDashboardContext();
  if (!context) return <NoAccess />;
  const { id } = await params;
  return <DashboardShell config={dashboards[context.role]}><AssociateDetails accountId={id} /></DashboardShell>;
}
