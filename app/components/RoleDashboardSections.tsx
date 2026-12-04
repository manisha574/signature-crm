import type { ActivityItem, DashboardSection, ProjectTile, StatTile, TableEntry } from "../lib/dashboards/types";
import { formatCurrency, type UserProfile } from "../lib/mock-data";
import DataTable, { type DataTableColumn } from "./DataTable";
import DonutProgress from "./DonutProgress";
import LineChart from "./LineChart";
import QuickActions from "./QuickActions";
import SectionCard from "./SectionCard";
import { Icon } from "./icons";
import StatusPill from "./StatusPill";

const inlineLinkClass = "shrink-0 text-sm font-semibold text-primary hover:text-blue-700 focus-visible:outline-offset-2";

export function calculatePercentChange(current: number, previous: number) {
  if (previous <= 0) return 0;
  return Math.round(((current / previous - 1) * 100) * 10) / 10;
}

function ViewAllLink({ href }: { href?: string }) {
  return href ? <a href={href} className={`inline-flex items-center gap-1 ${inlineLinkClass}`}>View All <Icon name="arrowRight" className="h-4 w-4" /></a> : null;
}

export function ApprovalsSection({ section }: { section: Extract<DashboardSection, { type: "approvals" }> }) {
  const tiles = [
    { label: "Pending", value: section.counts.pending, className: "bg-[#fff6df] text-amber-700", icon: "hourglass" as const },
    { label: "Approved", value: section.counts.approved, className: "bg-[#e7f8ee] text-green-700", icon: "check" as const },
    { label: "Rejected", value: section.counts.rejected, className: "bg-rose-50 text-rose-600", icon: "close" as const },
  ];
  return <SectionCard title={section.title} icon={section.icon} action={<ViewAllLink href={section.href} />}>
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {tiles.map((tile) => <div key={tile.label} className={`flex min-h-20 items-center justify-center gap-3 rounded-control px-3 py-3 ${tile.className}`}><Icon name={tile.icon} className="h-7 w-7 shrink-0" /><div><p className="text-sm font-medium text-slate-800">{tile.label}</p><p className="text-2xl font-extrabold leading-7 tabular-nums text-slate-950">{tile.value.toLocaleString("en-IN")}</p></div></div>)}
    </div>
  </SectionCard>;
}

export function QuickActionPanel({ section, user }: { section: Extract<DashboardSection, { type: "quickActionPanel" }>; user: UserProfile }) {
  return <QuickActions actions={section.actions} user={user} copy={{ title: section.title }} columns={section.columns} />;
}

export function SalesChartSection({ section }: { section: Extract<DashboardSection, { type: "salesChart" }> }) {
  const change = calculatePercentChange(section.thisMonth, section.lastMonth);
  return <SectionCard title={section.title} icon={section.icon}>
    <div className="mb-2 flex justify-end"><label className="sr-only" htmlFor="sales-period">Sales period</label><select id="sales-period" defaultValue={section.periodLabel} className="rounded-control border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-primary focus-visible:outline-offset-2"><option>{section.periodLabel}</option></select></div>
    <div className="grid min-w-0 grid-cols-1 items-center gap-3 xl:grid-cols-[minmax(0,1fr)_190px]">
      <LineChart points={section.points} ariaLabel={section.summary} />
      <div className="space-y-2">
        <div className="rounded-control bg-booking-tint px-4 py-3"><p className="text-sm text-slate-800">This Month Sales</p><p className="text-xl font-extrabold text-slate-950">{formatCurrency(section.thisMonth)}</p></div>
        <div className="rounded-control bg-slate-100 px-4 py-3"><p className="text-sm text-slate-800">Last Month Sales</p><p className="text-lg font-bold text-slate-950">{formatCurrency(section.lastMonth)}</p><p className={`text-sm font-bold ${change < 0 ? "text-rose-700" : "text-green-700"}`}>↑ {change >= 0 ? "+" : ""}{change.toFixed(1)}%</p></div>
      </div>
    </div>
  </SectionCard>;
}

const projectTileTone = { blue: "bg-blue-50 text-blue-700", green: "bg-green-50 text-green-700", amber: "bg-amber-50 text-amber-700", red: "bg-rose-50 text-rose-600" } as const;

export function ProjectOverviewSection({ section }: { section: Extract<DashboardSection, { type: "projectOverview" }> }) {
  return <SectionCard title={section.title} icon={section.icon} action={<ViewAllLink href={section.href} />}>
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {section.tiles.map((tile: ProjectTile) => <div key={tile.label} className="flex min-h-24 flex-col items-center justify-center rounded-control border border-card-border bg-white p-3 text-center"><Icon name={tile.icon} className={`mb-1 h-6 w-6 ${projectTileTone[tile.tone].split(" ")[1]}`} /><p className="text-sm leading-5 text-slate-800">{tile.label}</p><p className="text-2xl font-extrabold leading-7 text-slate-950">{tile.value.toLocaleString("en-IN")}</p></div>)}
    </div>
  </SectionCard>;
}

export function ActivitiesSection({ section }: { section: Extract<DashboardSection, { type: "activities" }> }) {
  return <SectionCard title={section.title} icon={section.icon} action={<ViewAllLink href={section.href} />}>
    <ul className="divide-y divide-slate-100">
      {section.items.map((item: ActivityItem) => <li key={`${item.text}-${item.timestamp}`} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3 first:pt-0 last:pb-0"><Icon name={item.icon} className={`h-5 w-5 shrink-0 ${item.icon === "checkCircle" ? "text-green-600" : "text-primary"}`} /><span className="min-w-0 flex-1 text-sm font-medium text-slate-900">{item.text}{item.amount !== undefined && ` ${formatCurrency(item.amount)}`}{item.suffix}</span>{section.showStatusPills !== false && <StatusPill status={item.status} />}<time className="ml-auto w-full text-right text-xs text-slate-600 sm:w-auto">{item.timestamp}</time></li>)}
    </ul>
  </SectionCard>;
}

const entryColumns: DataTableColumn<TableEntry>[] = [
  { key: "label", label: "Role", render: (entry) => <span className="font-semibold">{entry.label}</span> },
  { key: "value", label: "Count", render: (entry) => <span className="tabular-nums">{entry.value.toLocaleString("en-IN")}</span> },
];

export function HierarchyCountsSection({ section }: { section: Extract<DashboardSection, { type: "hierarchyCounts" }> }) {
  return <SectionCard title={<>{section.title} <span className="text-sm font-medium text-slate-600">(Active)</span></>} icon={section.icon} action={<ViewAllLink href={section.href} />}>
    <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2"><DataTable rows={section.left} columns={entryColumns} rowKey={(row) => row.id} emptyLabel="No hierarchy data" minWidth="0" /> <DataTable rows={section.right} columns={entryColumns} rowKey={(row) => row.id} emptyLabel="No hierarchy data" minWidth="0" /></div>
  </SectionCard>;
}

export function OfficeOverviewSection({ section }: { section: Extract<DashboardSection, { type: "officeOverview" }> }) {
  const tones = { blue: "bg-blue-50 text-blue-700", green: "bg-green-50 text-green-700", purple: "bg-purple-50 text-purple-700", amber: "bg-amber-50 text-amber-700", red: "bg-rose-50 text-rose-600" } as const;
  return <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">{section.tiles.map((tile: StatTile) => <article key={tile.label} className="flex min-h-24 items-center gap-3 rounded-card border border-card-border bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.07)]"><span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${tones[tile.tone]}`}><Icon name={tile.icon} className="h-6 w-6" /></span><div><p className="text-sm text-slate-700">{tile.label}</p><p className="text-2xl font-extrabold text-slate-950">{tile.value.toLocaleString("en-IN")}</p></div></article>)}</div>;
}

const rankChipTones = ["bg-blue-100 text-blue-700", "bg-green-100 text-green-700", "bg-purple-100 text-purple-700", "bg-amber-100 text-amber-800", "bg-rose-50 text-rose-600", "bg-sky-100 text-sky-700", "bg-purple-100 text-purple-700", "bg-green-100 text-green-700", "bg-amber-100 text-amber-800"];

export function AssociateCreationSection({ section }: { section: Extract<DashboardSection, { type: "associateCreation" }> }) {
  return <SectionCard title={section.title} icon={section.icon}>
    <p className="mb-3 text-sm text-slate-700">{section.description}</p>
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{section.ranks.map((rank, index) => <span key={rank} className={`flex min-h-10 items-center justify-center rounded-control px-2 text-sm font-bold ${rankChipTones[index % rankChipTones.length]}`}>{rank}</span>)}</div>
  </SectionCard>;
}

export function TeamHierarchySection({ section }: { section: Extract<DashboardSection, { type: "teamHierarchy" }> }) {
  return <SectionCard title={section.title} icon={section.icon}>
    <ul className="divide-y divide-slate-100">{section.links.map((link) => <li key={link.label}><a href={link.href} className="flex items-center justify-between gap-3 py-3 text-[15px] font-medium text-slate-900 focus-visible:outline-offset-2"><span className="flex items-center gap-3"><Icon name="hierarchy" className="h-5 w-5 text-slate-700" />{link.label}</span><span className="shrink-0 font-semibold text-primary">View <span aria-hidden="true">→</span></span></a></li>)}</ul>
  </SectionCard>;
}

export function SalesProgressSection({ section }: { section: Extract<DashboardSection, { type: "salesProgress" }> }) {
  const percentage = section.target > 0 ? Math.min(100, Math.round((section.achieved / section.target) * 100)) : 0;
  return <SectionCard title={section.title} icon={section.icon}>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0 flex-1 space-y-3">
        <div className="flex justify-between gap-3 border-b border-slate-100 pb-2 text-sm"><span>Sales Target</span><strong>{formatCurrency(section.target)}</strong></div>
        <div className="flex justify-between gap-3 border-b border-slate-100 pb-2 text-sm"><span>Achieved</span><strong>{formatCurrency(section.achieved)}</strong></div>
        <div><div className="mb-1 flex justify-between text-sm"><span>Progress</span><strong>{percentage}%</strong></div><div role="progressbar" aria-label="Sales target progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percentage} className="h-3 overflow-hidden rounded-full bg-card-border"><div className="h-full rounded-full bg-customer-icon" style={{ width: `${percentage}%` }} /></div></div>
      </div>
      <DonutProgress value={percentage} label="Sales target progress" />
    </div>
  </SectionCard>;
}
