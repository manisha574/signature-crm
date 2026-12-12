import { dashboardCopy, type QuickAction } from "../lib/mock-data";
import type { DashboardConfig, DashboardSection } from "../lib/dashboards/types";
import CommissionCard from "./CommissionCard";
import QuickActions from "./QuickActions";
import RecentBookings from "./RecentBookings";
import RankProgress from "./RankProgress";
import StatCard from "./StatCard";
import TeamOverview from "./TeamOverview";
import WelcomeBanner from "./WelcomeBanner";
import SectionCard from "./SectionCard";
import { Icon } from "./icons";
import { ActivitiesSection, ApprovalsSection, AssociateCreationSection, HierarchyCountsSection, OfficeOverviewSection, ProjectOverviewSection, QuickActionPanel, SalesChartSection, SalesProgressSection, TeamHierarchySection } from "./RoleDashboardSections";
import CustomerDashboardSections from "./CustomerDashboardSections";

function sectionIsVisible(section: DashboardSection, config: DashboardConfig) {
  return !section.requires || config.permissions[section.requires];
}

function renderSection(section: DashboardSection, config: DashboardConfig) {
  switch (section.type) {
    case "rankProgress":
      return <RankProgress key={`${section.row}-${section.type}`} progress={section.progress} user={config.user} copy={dashboardCopy.rankProgress} />;
    case "quickActions": {
      const actions = section.actions.filter((action: QuickAction) => !action.requires || config.permissions[action.requires]);
      return <QuickActions key={`${section.row}-${section.type}`} actions={actions} user={config.user} copy={dashboardCopy.quickActions} />;
    }
    case "recentBookings":
      return <RecentBookings key={`${section.row}-${section.type}`} bookings={section.bookings} copy={dashboardCopy.bookings} showRowNumber={section.numbered} />;
    case "commission":
      return <CommissionCard key={`${section.row}-${section.type}`} commission={section.commission} copy={dashboardCopy.commission} />;
    case "teamOverview":
      return <TeamOverview key={`${section.row}-${section.type}`} title={section.title} icon="team" rows={section.rows} />;
    case "myTeam":
      return (
        <SectionCard key={`${section.row}-${section.type}`} title={section.title} icon={section.icon}>
          <ul className="divide-y divide-slate-100">
            {section.groups.map((group) => (
              <li key={group.title}>
                <a href={group.href} className="flex items-center justify-between py-3 text-[15px] font-medium text-slate-900 focus-visible:outline-offset-2">
                  <span className="flex items-center gap-3"><Icon name="team" className="h-5 w-5 text-primary" />{group.title}</span>
                  <span className="font-bold tabular-nums">{group.count}</span>
                </a>
              </li>
            ))}
          </ul>
        </SectionCard>
      );
    case "approvals":
      return <ApprovalsSection key={`${section.row}-${section.type}`} section={section} />;
    case "quickActionPanel":
      return <QuickActionPanel key={`${section.row}-${section.type}`} section={section} user={config.user} />;
    case "salesChart":
      return <SalesChartSection key={`${section.row}-${section.type}`} section={section} />;
    case "projectOverview":
      return <ProjectOverviewSection key={`${section.row}-${section.type}`} section={section} />;
    case "activities":
      return <ActivitiesSection key={`${section.row}-${section.type}`} section={section} />;
    case "hierarchyCounts":
      return <HierarchyCountsSection key={`${section.row}-${section.type}`} section={section} />;
    case "officeOverview":
      return <OfficeOverviewSection key={`${section.row}-${section.type}`} section={section} />;
    case "associateCreation":
      return <AssociateCreationSection key={`${section.row}-${section.type}`} section={section} />;
    case "teamHierarchy":
      return <TeamHierarchySection key={`${section.row}-${section.type}`} section={section} />;
    case "salesProgress":
      return <SalesProgressSection key={`${section.row}-${section.type}`} section={section} />;
    case "customerDashboard":
      return <CustomerDashboardSections key={`${section.row}-${section.type}`} data={section.data} />;
  }
}

const rowLayouts: Record<string, string> = {
  promotion: "grid-cols-1 lg:grid-cols-[3fr_2fr]",
  bottom: "grid-cols-1 lg:grid-cols-[1.7fr_1fr]",
  details: "grid-cols-1 lg:grid-cols-[1fr_1.3fr]",
  approvals: "grid-cols-1 lg:grid-cols-[1.2fr_1fr]",
  projectSales: "grid-cols-1 lg:grid-cols-[2fr_3fr]",
  salesProjects: "grid-cols-1 lg:grid-cols-[1fr_1fr]",
  activitiesHierarchy: "grid-cols-1 lg:grid-cols-[1.25fr_1fr]",
  officeActions: "grid-cols-1 lg:grid-cols-[1.1fr_1fr_1fr]",
  officeBottom: "grid-cols-1 lg:grid-cols-[1.7fr_1.3fr]",
  activities: "grid-cols-1 lg:grid-cols-[1.7fr_1fr]",
};

export default function DashboardPage({ config, joiningLinkSponsor }: { config: DashboardConfig; joiningLinkSponsor?: { name: string; rank: string } | null }) {
  const sections = config.sections.filter((section) => sectionIsVisible(section, config));
  const stats = config.stats.filter((stat) => !stat.requires || config.permissions[stat.requires]);
  const rows: { id: string; sections: DashboardSection[] }[] = [];
  sections.forEach((section) => {
    const previousRow = rows.at(-1);
    if (previousRow?.id === section.row) previousRow.sections.push(section);
    else rows.push({ id: section.row, sections: [section] });
  });
  const orderRowSections = (row: { id: string; sections: DashboardSection[] }) => {
    const order = config.rowOrder?.[row.id];
    return order ? [...row.sections].sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type)) : row.sections;
  };

  return (
    <div className="space-y-5">
      {config.user.accountStatus === "Pending Approval" && (
        <section role="status" aria-label="Pending approval" className="overflow-hidden rounded-card border border-slate-200 bg-white text-slate-950 shadow-sm">
          <div className="flex flex-wrap items-start gap-4 bg-sidebar px-4 py-4 text-white sm:items-center sm:px-6">
            <span aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-emerald-500 text-2xl font-bold text-white ring-4 ring-white/15">✓</span>
            <div className="min-w-0 flex-1">
              <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">Congratulations, {config.user.name}!</h1>
              <p className="mt-1 text-sm leading-5 text-slate-200">Your Associate registration has been submitted and is awaiting review.</p>
            </div>
            <span className="inline-flex rounded-full border border-amber-200/50 bg-amber-300 px-3 py-1 text-sm font-bold text-amber-950">Pending Approval</span>
          </div>
          <dl className="grid gap-x-8 px-4 py-2 sm:grid-cols-2 sm:px-6">
            <div className="border-b border-slate-200 py-3"><dt className="text-sm text-slate-600">Associate Name</dt><dd className="mt-1 font-bold">{config.user.name}</dd></div>
            <div className="border-b border-slate-200 py-3 sm:border-b-0"><dt className="text-sm text-slate-600">Associate Rank</dt><dd className="mt-1 font-bold">{config.user.associateRank ?? config.user.accountType}</dd></div>
            {config.user.associateId && <div className="py-3 sm:col-span-2"><dt className="text-sm text-slate-600">Associate ID</dt><dd className="mt-1 font-bold">{config.user.associateId}</dd></div>}
          </dl>
          <p className="mx-4 mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950 sm:mx-6">Your dashboard access is restricted until an Admin or Super Admin approves your registration.</p>
        </section>
      )}
      <WelcomeBanner
        user={config.user}
        welcome={config.welcome}
        showMagicLink={!joiningLinkSponsor && (config.role === "admin" || config.role === "super-admin")}
        joiningLinkSponsor={joiningLinkSponsor}
      />
      {stats.length > 0 && (
        <section aria-label={dashboardCopy.dashboard.statistics} className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-[repeat(var(--stat-count),minmax(0,1fr))]" style={{ "--stat-count": stats.length } as React.CSSProperties}>
          {stats.map((stat) => <StatCard key={stat.label} stat={stat} compact={stats.length > 4} />)}
        </section>
      )}
      {rows.map((row) => (
        <section key={row.id} aria-label={dashboardCopy.dashboard[row.id as keyof typeof dashboardCopy.dashboard] ?? row.sections.map((section) => section.title).join(" and ")} className={`grid min-w-0 gap-5 ${row.sections.length === 1 ? "grid-cols-1" : config.rowColumns?.[row.id] ?? rowLayouts[row.id] ?? "grid-cols-1"}`}>
          {orderRowSections(row).map((section) => renderSection(section, config))}
        </section>
      ))}
    </div>
  );
}
