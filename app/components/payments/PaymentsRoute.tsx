import DashboardShell from "@/app/components/DashboardShell";
import NoAccess from "@/app/components/NoAccess";
import PaymentsModulePage from "./PaymentsModulePage";
import { getPaymentsDashboardAccess } from "@/app/lib/admin-payments-access";
import { PAYMENT_SCREENS, type PaymentSection } from "@/app/lib/payments-navigation";

export default async function PaymentsRoute({ section }: { section: PaymentSection }) {
  const config = await getPaymentsDashboardAccess();
  if (!config) return <NoAccess />;
  const screen = PAYMENT_SCREENS.find((item) => item.id === section);
  if (!screen) return <NoAccess />;
  const pageConfig = { ...config, topbar: { ...config.topbar, title: screen.label } };
  return <DashboardShell config={pageConfig}><PaymentsModulePage key={section} section={section} /></DashboardShell>;
}
