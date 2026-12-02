import type { Metadata } from "next";
import Link from "next/link";
import DashboardShell from "../components/DashboardShell";
import NoAccess from "../components/NoAccess";
import SectionCard from "../components/SectionCard";
import { getSuperAdminDashboardConfig } from "../lib/super-admin-access";

export const metadata: Metadata = {
  title: "Admins | Signature Developers CRM",
  description: "Administrator account management.",
};

export const instant = false;

export default async function AdminsPage() {
  const config = await getSuperAdminDashboardConfig();
  if (!config) return <NoAccess />;

  return (
    <DashboardShell config={config}>
      <div className="mx-auto max-w-5xl space-y-5">
        <nav aria-label="Breadcrumb" className="text-sm text-slate-600">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <li><Link href="/" className="rounded-sm font-medium text-primary hover:underline focus-visible:outline-offset-2">Dashboard</Link></li>
            <li aria-hidden="true" className="text-slate-400">/</li>
            <li>User Management</li>
            <li aria-hidden="true" className="text-slate-400">/</li>
            <li aria-current="page" className="font-semibold text-slate-800">Admins</li>
          </ol>
        </nav>

        <SectionCard
          title="Admins"
          icon="team"
          action={(
            <Link href="/admins/new" className="inline-flex min-h-10 items-center justify-center rounded-control bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-offset-2">
              Add Admin
            </Link>
          )}
        >
          <p className="py-4 text-sm text-slate-600">Admin listing will be available when account management is integrated.</p>
        </SectionCard>
      </div>
    </DashboardShell>
  );
}
