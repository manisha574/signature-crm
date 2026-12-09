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
        <section role="status" aria-label="Pending approval" className="rounded-card border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 sm:px-5">
          <p className="font-semibold">Pending Approval</p>
          <p className="mt-1">Your Associate registration is under review. Dashboard access is limited until an Admin or Super Admin approves it.</p>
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
