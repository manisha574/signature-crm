import type { Metadata } from "next";
import Link from "next/link";
import DashboardShell from "../../components/DashboardShell";
import NoAccess from "../../components/NoAccess";
import AssociateApprovals from "../../components/associates/AssociateApprovals";
import { getAssociateCreationDashboardConfig } from "../../lib/associate-access";

export const metadata: Metadata = {
  title: "Associate Approvals | Signature Developers CRM",
  description: "Review pending Associate registrations.",
};

export const instant = false;

export default async function AssociateApprovalsPage() {
  const config = await getAssociateCreationDashboardConfig();
  if (!config) return <NoAccess />;

  return (
    <DashboardShell config={config}>
      <div className="mx-auto max-w-6xl space-y-5">
        <nav aria-label="Breadcrumb" className="text-sm text-slate-600">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <li><Link href="/" className="rounded-sm font-medium text-primary hover:underline focus-visible:outline-offset-2">Dashboard</Link></li>
            <li aria-hidden="true" className="text-slate-400">/</li>
            <li>Associates</li>
            <li aria-hidden="true" className="text-slate-400">/</li>
            <li aria-current="page" className="font-semibold text-slate-800">Approval Requests</li>
          </ol>
        </nav>
        <header>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Associate Approval Requests</h1>
          <p className="mt-1.5 text-sm text-slate-600 sm:text-base">Review pending registrations using the existing approval workflow.</p>
        </header>
        <AssociateApprovals />
      </div>
    </DashboardShell>
  );
}
