import type { Metadata } from "next";
import Link from "next/link";
import AddAdminForm from "../../components/AddAdminForm";
import DashboardShell from "../../components/DashboardShell";
import NoAccess from "../../components/NoAccess";
import SectionCard from "../../components/SectionCard";
import { getSuperAdminDashboardConfig } from "../../lib/super-admin-access";

export const metadata: Metadata = {
  title: "Add New Admin | Signature Developers CRM",
  description: "Create an administrator account for your organization.",
};

export const instant = false;

export default async function NewAdminPage() {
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
            <li aria-current="page" className="font-semibold text-slate-800">Add Admin</li>
          </ol>
        </nav>

        <header>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Add New Admin</h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">Create an administrator account for your organization.</p>
        </header>

        <SectionCard title="Administrator details" icon="team">
          <AddAdminForm />
        </SectionCard>
      </div>
    </DashboardShell>
  );
}
