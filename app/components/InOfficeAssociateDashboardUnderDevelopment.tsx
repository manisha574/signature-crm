import { inOfficeDashboard } from "../lib/dashboards/in-office";
import type { DashboardConfig } from "../lib/dashboards/types";
import DashboardShell from "./DashboardShell";

const placeholderCards = [
  { title: "Associate workspace", description: "Associate tools and team views are being prepared." },
  { title: "Customer workspace", description: "Customer management features are coming soon." },
  { title: "Bookings and reports", description: "Booking and reporting features are under development." },
];

export default function InOfficeAssociateDashboardUnderDevelopment({
  name,
  accountStatus,
}: {
  name: string;
  accountStatus: string;
}) {
  const isPending = accountStatus === "PENDING_APPROVAL";
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  const config: DashboardConfig = {
    ...inOfficeDashboard,
    user: {
      ...inOfficeDashboard.user,
      name,
      initials: initials || inOfficeDashboard.user.initials,
    },
    sidebar: {
      ...inOfficeDashboard.sidebar,
      items: isPending
        ? inOfficeDashboard.sidebar.items.filter((item) => item.id === "dashboard")
        : inOfficeDashboard.sidebar.items,
    },
    topbar: {
      ...inOfficeDashboard.topbar,
      actions: isPending ? [] : inOfficeDashboard.topbar.actions,
    },
    permissions: isPending
      ? { financial: false, restrictedAdminFinancials: false, adminFinancialVisibility: false, inOfficeCommission: false, inOfficeAssociateCreation: false }
      : inOfficeDashboard.permissions,
  };

  return (
    <DashboardShell config={config}>
      <div className="mx-auto w-full max-w-5xl space-y-5">
        <header className="rounded-xl bg-sidebar px-5 py-5 text-white shadow-sm sm:px-7 sm:py-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-300">Signature Developers CRM</p>
          <h1 className="mt-2 text-2xl font-bold sm:text-3xl">In-Office Associate Dashboard</h1>
          <p className="mt-2 text-sm text-slate-200 sm:text-base">Welcome, {name}</p>
        </header>

        {isPending && (
          <section role="status" aria-label="Pending approval" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 sm:px-5">
            <p className="font-semibold">Pending Approval</p>
            <p className="mt-1">Your account is awaiting review. Dashboard features will become available after approval.</p>
          </section>
        )}

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <h2 className="text-xl font-bold text-slate-950">Dashboard under development</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 sm:text-base">
            Your In-Office Associate workspace is being prepared. This preview shows the areas planned for your role.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {placeholderCards.map((card) => (
              <article key={card.title} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <h3 className="font-semibold text-slate-900">{card.title}</h3>
                <p className="mt-2 text-sm leading-5 text-slate-600">{card.description}</p>
                <span className="mt-4 inline-flex rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">Coming soon</span>
              </article>
            ))}
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
