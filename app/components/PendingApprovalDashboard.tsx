import type { Identity } from "@/src/lib/auth/types";
import { paDashboard } from "../lib/dashboards/pa";
import type { DashboardConfig } from "../lib/dashboards/types";
import { getPendingApprovalBannerCopy } from "../lib/pending-approval-status";
import DashboardShell from "./DashboardShell";
import PendingApprovalRefreshButton from "./PendingApprovalRefreshButton";
import { Icon } from "./icons";

type RegistrationSummary = {
  id: string;
  status: string;
  sponsor_account_id: string | null;
  created_at: string;
} | null;

export default function PendingApprovalDashboard({
  identity,
  registration,
}: {
  identity: Identity;
  registration: RegistrationSummary;
}) {
  const name = identity.display_name?.trim() || "Associate";
  const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  const bannerCopy = getPendingApprovalBannerCopy(registration?.status);
  const config: DashboardConfig = {
    ...paDashboard,
    user: {
      ...paDashboard.user,
      name,
      initials: initials || "A",
      associateId: identity.sg_id,
      associateRank: null,
      accountStatus: "Inactive",
    },
    topbar: {
      ...paDashboard.topbar,
      title: bannerCopy.subheading ? `${bannerCopy.heading} · ${bannerCopy.subheading}` : bannerCopy.heading,
      actions: [],
    },
    sidebar: {
      ...paDashboard.sidebar,
      items: paDashboard.sidebar.items.filter((item) => item.id === "dashboard"),
    },
    stats: [],
    sections: [],
    permissions: {
      financial: false,
      restrictedAdminFinancials: false,
      adminFinancialVisibility: false,
      inOfficeCommission: false,
      inOfficeAssociateCreation: false,
    },
  };

  return (
    <DashboardShell config={config}>
      <div className="mx-auto max-w-5xl space-y-5">
        <section className="rounded-card border border-card-border bg-banner p-5 sm:p-7">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-amber-600 shadow-sm">
              <Icon name="hourglass" className="h-7 w-7" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold uppercase tracking-wide text-primary">Associate account</p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">{bannerCopy.heading}</h1>
              {bannerCopy.subheading && (
                <p className="mt-1 text-sm font-semibold text-amber-800">{bannerCopy.subheading}</p>
              )}
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-700">
                {bannerCopy.description}
              </p>
              <PendingApprovalRefreshButton registrationStatus={registration?.status ?? null} />
            </div>
          </div>
        </section>

        <section aria-labelledby="pending-account-details" className="rounded-card border border-card-border bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 id="pending-account-details" className="text-lg font-bold text-slate-950">Your registration details</h2>
              <p className="mt-1 text-sm text-slate-600">Submitted {registration?.created_at ? new Date(registration.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "date unavailable"}</p>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1.5 text-sm font-semibold text-amber-800">
              <Icon name={registration?.status === "PENDING" || !registration ? "clock" : "approval"} className="h-4 w-4" /> {bannerCopy.badge}
            </span>
          </div>

          <dl className="mt-4 grid gap-x-8 sm:grid-cols-2">
            <Detail label="Applicant name" value={name} />
            <Detail label="Proposed rank" value={identity.associate_rank ?? "Unavailable"} />
            <Detail label="Associate ID" value={identity.sg_id ?? "Unavailable"} />
            <Detail label="Registration ID" value={registration?.id ?? "Unavailable"} />
            <Detail
              label="Referred by"
              value={registration?.sponsor_account_id ? "Sponsor linked; name unavailable in this view" : "No sponsor listed"}
            />
          </dl>
          {registration?.sponsor_account_id && (
            <p className="mt-3 text-xs leading-5 text-slate-500">
              Your sponsor relationship is recorded. Sponsor names are not exposed to pending accounts by the current API and database access rules.
            </p>
          )}
        </section>

        <section aria-label="Locked actions" className="grid gap-4 sm:grid-cols-2">
          <LockedAction title="Add Customer" icon="customers" />
          <LockedAction title="Add Investor" icon="investors" />
        </section>
      </div>
    </DashboardShell>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 justify-between gap-4 border-b border-slate-100 py-3">
      <dt className="shrink-0 text-sm text-slate-600">{label}</dt>
      <dd className="min-w-0 break-words text-right text-sm font-semibold text-slate-950">{value}</dd>
    </div>
  );
}

function LockedAction({ title, icon }: { title: string; icon: "customers" | "investors" }) {
  return (
    <div aria-disabled="true" className="flex min-h-24 items-center gap-4 rounded-card border border-slate-200 bg-slate-50 px-5 py-4 text-slate-500">
      <Icon name={icon} className="h-7 w-7 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-slate-700">{title}</p>
        <p className="mt-1 text-sm">Available after Admin approval</p>
      </div>
      <span className="shrink-0 rounded-full bg-slate-200 px-2.5 py-1 text-xs font-semibold">Locked</span>
    </div>
  );
}
