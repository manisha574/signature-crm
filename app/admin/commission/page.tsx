import { Suspense } from "react";
import DashboardShell from "@/app/components/DashboardShell";
import NoAccess from "@/app/components/NoAccess";
import AdminCommissionPage from "@/app/components/admin/AdminCommissionPage";
import { getCommissionDashboardAccess } from "@/app/lib/admin-commission-access";

async function CommissionOverviewContent() {
  const access = await getCommissionDashboardAccess();
  if (!access) return <NoAccess />;
  return <DashboardShell config={{ ...access.config, topbar: { ...access.config.topbar, title: "Commission & Payouts" } }}><AdminCommissionPage section="overview" canManagePolicy={access.canManagePolicy} canCreateTargets={access.canCreateTargets} canEvaluateTargets={access.canEvaluateTargets} canManagePayouts={access.canManagePayouts} canViewGlobalReports={access.canViewGlobalReports} canViewTransactions={access.canViewTransactions} canCreateTransactions={access.canCreateTransactions} canPreviewCommission={access.canPreviewCommission} canManageCalculations={access.canManageCalculations} canSetFinalPrice={access.canSetFinalPrice} canManageStatements={access.canManageStatements} isSuperAdmin={access.isSuperAdmin} /></DashboardShell>;
}
export default function CommissionOverviewPage() {
  return <Suspense fallback={<div className="p-6 text-sm text-slate-600">Loading Commission &amp; Payouts…</div>}><CommissionOverviewContent /></Suspense>;
}
