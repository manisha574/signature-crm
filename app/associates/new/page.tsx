import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import AddAssociateForm from "../../components/associates/AddAssociateForm";
import DashboardShell from "../../components/DashboardShell";
import NoAccess from "../../components/NoAccess";
import { mockAssociateProjects, mockAssociateRanks } from "../../lib/associate-form-data";
import { dashboards } from "../../lib/dashboards";
import { isPendingAssociate, pickDashboard } from "../../lib/dashboard-access";
import { canCreateAssociate, effectiveRole, PERMISSIONS } from "@/src/config/authorization/authorization";
import type { AssociateRank } from "@/src/config/authorization/authorization";
import { resolveIdentity } from "@/src/lib/auth/identity";

export const metadata: Metadata = {
  title: "Associate Joining Form | Signature Developers CRM",
  description: "Complete the Associate Joining Form.",
};

export const instant = false;

export default async function NewAssociatePage() {
  await connection();
  const identity = await resolveIdentity();
  if (!identity) redirect("/login");

  const dashboardRole = pickDashboard(identity);
  const config = dashboardRole ? dashboards[dashboardRole] : null;
  const creatorRole = effectiveRole(identity);
  const hasCreatePermission = identity.permissions.includes(PERMISSIONS.ASSOCIATES_CREATE);
  const canCreateInOfficeAssociate = identity.account_type === "OFFICE" && ["ADMIN", "SUPER_ADMIN"].includes(identity.office_role ?? "");
  const rankOptions = mockAssociateRanks.filter((rank) => {
    if (rank.value === "IN_OFFICE_ASSOCIATE") return canCreateInOfficeAssociate;
    return Boolean(creatorRole && canCreateAssociate(creatorRole, rank.value as AssociateRank));
  });
  if (!config || isPendingAssociate(identity) || !hasCreatePermission || rankOptions.length === 0) return <NoAccess />;

  // const sponsor = identity.account_type === "OFFICE" && ["ADMIN", "SUPER_ADMIN"].includes(identity.office_role ?? "")
  //   ? null
  //   : {
  //       name: identity.display_name ?? "",
  //       id: identity.sg_id ?? "Not assigned",
  //       rank: identity.office_role === "IN_OFFICE_ASSOCIATE" ? "In-Office Associate" : identity.associate_rank,
  //     };
  const sponsor = {
  name: identity.display_name ?? "Not available",
  id: identity.sg_id ?? "Not assigned",
  rank:
    identity.office_role === "SUPER_ADMIN"
      ? "Super Admin"
      : identity.office_role === "ADMIN"
        ? "Admin"
        : identity.office_role === "IN_OFFICE_ASSOCIATE"
          ? "In-Office Associate"
          : identity.associate_rank,
};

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
