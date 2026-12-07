import type { Metadata } from "next";
import Link from "next/link";
import AddAssociateForm from "../../components/associates/AddAssociateForm";
import DashboardShell from "../../components/DashboardShell";
import NoAccess from "../../components/NoAccess";
import { mockAssociateProjects } from "../../lib/associate-form-data";
import { getAssociateCreatorContext } from "../../lib/associate-access";

export const metadata: Metadata = {
  title: "Associate Joining Form | Signature Developers CRM",
  description: "Complete the Associate Joining Form.",
};

export const instant = false;

export default async function NewAssociatePage() {
  const context = await getAssociateCreatorContext();
  if (!context) return <NoAccess />;
  const { config, sponsor, rankOptions, canCreateInOfficeAssociate } = context;

  return (
    <DashboardShell config={config}>
      <div className="mx-auto max-w-6xl space-y-5">
        <nav aria-label="Breadcrumb" className="text-sm text-slate-600">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <li><Link href="/" className="rounded-sm font-medium text-primary hover:underline focus-visible:outline-offset-2">Dashboard</Link></li>
            <li aria-hidden="true" className="text-slate-400">/</li>
            <li>Associates</li>
            <li aria-hidden="true" className="text-slate-400">/</li>
            <li aria-current="page" className="font-semibold text-slate-800">Add Associate</li>
          </ol>
        </nav>
        <header>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Associate Joining Form</h1>
          <p className="mt-1.5 text-sm text-slate-600 sm:text-base">Complete the Associate joining details and submit the registration for approval.</p>
        </header>
        <AddAssociateForm
          sponsor={sponsor}
          rankOptions={rankOptions}
          canCreateInOfficeAssociate={canCreateInOfficeAssociate}
          projects={mockAssociateProjects}
          applicationDate={new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date())}
        />
      </div>
    </DashboardShell>
  );
}
