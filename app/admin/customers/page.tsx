import DashboardShell from "../../components/DashboardShell";
import NoAccess from "../../components/NoAccess";
import { connection } from "next/server";
import CustomersManagement from "../../components/admin/CustomersManagement";
import { dashboards } from "../../lib/dashboards";
import { getCustomerDashboardContext } from "../../lib/customer-access";
import { PERMISSIONS } from "@/src/config/authorization/authorization";

export const instant = false;

export default async function CustomerManagementRoute() {
  await connection();
  const context = await getCustomerDashboardContext();
  if (!context) return <NoAccess />;
  return (
    <DashboardShell config={dashboards[context.role]}>
      <CustomersManagement
        canCreate={context.identity.permissions.includes(PERMISSIONS.CUSTOMERS_CREATE)}
        canSuspend={context.identity.permissions.includes(PERMISSIONS.USERS_SUSPEND)}
        canViewBookings={context.identity.permissions.includes(PERMISSIONS.REGISTRATIONS_VIEW)}
      />
    </DashboardShell>
  );
}
