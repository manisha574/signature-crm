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
      return <RecentBookings key={`${section.row}-${section.type}`} bookings={section.bookings} copy={dashboardCopy.bookings} />;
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
  }
}

const rowLayouts: Record<string, string> = {
  promotion: "grid-cols-1 lg:grid-cols-[3fr_2fr]",
  bottom: "grid-cols-1 lg:grid-cols-[1.7fr_1fr]",
  details: "grid-cols-1 lg:grid-cols-[1fr_1.3fr]",
};

export default function DashboardPage({ config }: { config: DashboardConfig }) {
  const sections = config.sections.filter((section) => sectionIsVisible(section, config));
  const stats = config.stats.filter((stat) => !stat.requires || config.permissions[stat.requires]);
  const rows: { id: string; sections: DashboardSection[] }[] = [];
  sections.forEach((section) => {
    const previousRow = rows.at(-1);
    if (previousRow?.id === section.row) previousRow.sections.push(section);
    else rows.push({ id: section.row, sections: [section] });
  });

  return (
    <div className="space-y-5">
      <WelcomeBanner user={config.user} welcome={config.welcome} />
      {stats.length > 0 && (
        <section aria-label={dashboardCopy.dashboard.statistics} className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-[repeat(var(--stat-count),minmax(0,1fr))]" style={{ "--stat-count": stats.length } as React.CSSProperties}>
          {stats.map((stat) => <StatCard key={stat.label} stat={stat} compact={stats.length > 4} />)}
        </section>
      )}
      {rows.map((row) => (
        <section key={row.id} aria-label={dashboardCopy.dashboard[row.id as keyof typeof dashboardCopy.dashboard] ?? row.sections.map((section) => section.title).join(" and ")} className={`grid min-w-0 gap-5 ${rowLayouts[row.id] ?? "grid-cols-1"}`}>
          {row.sections.map((section) => renderSection(section, config))}
        </section>
      ))}
    </div>
  );
}
