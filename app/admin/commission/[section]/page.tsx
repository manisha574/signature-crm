import { notFound } from "next/navigation";
import { Suspense } from "react";
import DashboardShell from "@/app/components/DashboardShell";
import NoAccess from "@/app/components/NoAccess";
import AdminCommissionPage, { type AdminCommissionSection } from "@/app/components/admin/AdminCommissionPage";
import { getCommissionDashboardAccess } from "@/app/lib/admin-commission-access";

const sections = new Set<AdminCommissionSection>(["payout-requests", "approval-queue", "disbursed", "rules", "hierarchy-targets"]);

async function CommissionSectionContent({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!sections.has(section as AdminCommissionSection)) notFound();
  const access = await getCommissionDashboardAccess();
  if (!access) return <NoAccess />;
  return <DashboardShell config={{ ...access.config, topbar: { ...access.config.topbar, title: "Commission & Payouts" } }}><AdminCommissionPage section={section as AdminCommissionSection} canManagePolicy={access.canManagePolicy} canCreateTargets={access.canCreateTargets} canEvaluateTargets={access.canEvaluateTargets} canManagePayouts={access.canManagePayouts} canViewGlobalReports={access.canViewGlobalReports} canViewTransactions={access.canViewTransactions} canCreateTransactions={access.canCreateTransactions} canPreviewCommission={access.canPreviewCommission} canManageCalculations={access.canManageCalculations} canSetFinalPrice={access.canSetFinalPrice} canManageStatements={access.canManageStatements} isSuperAdmin={access.isSuperAdmin} /></DashboardShell>;
}

export default function CommissionSectionPage({ params }: { params: Promise<{ section: string }> }) {
  return <Suspense fallback={<div className="p-6 text-sm text-slate-600">Loading Commission &amp; Payouts…</div>}><CommissionSectionContent params={params} /></Suspense>;
}
