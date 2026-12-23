"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/app/components/icons";
import CommissionDataSourceBadge from "./CommissionDataSourceBadge";
import { associateSales, descendantsCount, demoAssociates, demoTargets, sponsorOf, teamSales, type DemoAssociate, type DemoTarget } from "@/app/lib/commission-demo-data";

const fmt = new Intl.NumberFormat("en-IN");
const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const money = (amount: number) => currency.format(amount);
const roots = demoAssociates.filter((associate) => !associate.sponsorId);
const directChildren = (id: string) => demoAssociates.filter((associate) => associate.sponsorId === id);
const directRecordsSales = (id: string) => associateSales(id);
const rankNext: Record<string, string> = { PA: "SPA", SPA: "TM", TM: "AGM", AGM: "BM", BM: "RBM", RBM: "ZBM", ZBM: "EBP", EBP: "CBP" };
const percent = (achieved: number, target: number) => target ? Math.min(100, Math.round((achieved / target) * 100)) : 0;

function Panel({ title, icon, children, action }: { title: string; icon: "hierarchy" | "team" | "targets" | "award" | "sales"; children: React.ReactNode; action?: React.ReactNode }) {
  return <section className="min-w-0 rounded-xl border border-blue-100 bg-white p-4 shadow-sm"><div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="flex items-center gap-2 font-bold text-slate-900"><Icon name={icon} className="h-5 w-5 text-primary" />{title}</h2>{action}</div>{children}</section>;
}

function Metric({ label, value, icon, tone = "blue" }: { label: string; value: string; icon: "team" | "hierarchy" | "targets" | "award" | "sales"; tone?: "blue" | "green" | "amber" | "purple" }) {
  const color = { blue: "border-blue-100 bg-blue-50 text-blue-700", green: "border-green-100 bg-green-50 text-green-700", amber: "border-amber-100 bg-amber-50 text-amber-700", purple: "border-violet-100 bg-violet-50 text-violet-700" }[tone];
  return <article className={`flex min-h-[78px] min-w-0 items-center gap-3 rounded-xl border p-3 shadow-sm ${color}`}><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white"><Icon name={icon} className="h-6 w-6" /></span><div className="min-w-0"><p className="text-xs text-slate-600">{label}</p><p className="mt-0.5 truncate text-lg font-extrabold text-slate-900">{value}</p></div></article>;
}

function statusClass(status: DemoAssociate["status"]) {
  return status === "ACTIVE" ? "bg-green-100 text-green-800" : status === "PENDING_APPROVAL" ? "bg-amber-100 text-amber-900" : "bg-slate-100 text-slate-700";
}

function HierarchyNode({ associate, selectedId, setSelectedId, expanded, toggleExpanded, search }: { associate: DemoAssociate; selectedId: string; setSelectedId: (id: string) => void; expanded: Set<string>; toggleExpanded: (id: string) => void; search: string }) {
  const children = directChildren(associate.id);
  const hasChildren = children.length > 0;
  const matches = !search || `${associate.name} ${associate.sgId} ${associate.rank}`.toLowerCase().includes(search.toLowerCase());
  const descendantMatches = (id: string): boolean => directChildren(id).some((child) => `${child.name} ${child.sgId} ${child.rank}`.toLowerCase().includes(search.toLowerCase()) || descendantMatches(child.id));
  if (search && !matches && !descendantMatches(associate.id)) return null;
  const open = expanded.has(associate.id) || (search && descendantMatches(associate.id));
  return <li className="relative pl-5"><div className={`relative flex min-w-0 items-center gap-2 rounded-lg border px-2 py-2 ${selectedId === associate.id ? "border-primary bg-blue-50" : "border-slate-200 bg-white"}`}>
    {hasChildren && <button type="button" onClick={() => toggleExpanded(associate.id)} aria-label={`${open ? "Collapse" : "Expand"} ${associate.name}`} aria-expanded={!!open} className="absolute -left-[22px] flex h-5 w-5 items-center justify-center rounded-full border border-blue-200 bg-white text-primary">{open ? "−" : "+"}</button>}
    <button type="button" onClick={() => setSelectedId(associate.id)} className="flex min-w-0 flex-1 items-center gap-2 text-left"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-primary">{associate.name.split(" ").map((part) => part[0]).join("")}</span><span className="min-w-0"><strong className="block truncate text-xs text-slate-900">{associate.name}</strong><span className="block truncate text-[10px] text-slate-500">{associate.sgId} · {associate.rank}</span></span></button>
    <span className={`hidden rounded-full px-2 py-1 text-[9px] font-bold sm:inline-flex ${statusClass(associate.status)}`}>{associate.status.replaceAll("_", " ")}</span><span className="shrink-0 rounded-full bg-violet-100 px-2 py-1 text-[9px] font-semibold text-violet-800">Team {children.length}</span>
  </div>{open && children.length > 0 && <ul className="mt-2 space-y-2 border-l border-blue-200">{children.map((child) => <HierarchyNode key={child.id} associate={child} selectedId={selectedId} setSelectedId={setSelectedId} expanded={expanded} toggleExpanded={toggleExpanded} search={search} />)}</ul>}</li>;
}

function ProfilePanel({ associate }: { associate: DemoAssociate }) {
  const sponsor = sponsorOf(associate);
  const children = directChildren(associate.id);
  const teamTarget = demoTargets.filter((target) => target.associateId === associate.id).reduce((sum, target) => sum + target.targetSales, 0);
  const target = demoTargets.find((item) => item.associateId === associate.id);
  const achievement = target ? percent(target.achievedSales, target.targetSales) : 0;
  return <Panel title="Associate Profile & Team Summary" icon="team" action={<span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${statusClass(associate.status)}`}>{associate.status.replaceAll("_", " ")}</span>}>
    <div className="flex flex-wrap items-start gap-3 border-b border-slate-100 pb-3"><span className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-primary">{associate.name.split(" ").map((part) => part[0]).join("")}</span><div className="min-w-0 flex-1"><h3 className="font-bold text-slate-900">{associate.name} <span className="font-medium text-slate-500">({associate.sgId})</span></h3><p className="mt-0.5 text-xs text-slate-600">{associate.rank} · {associate.city} · {associate.mobile}</p><p className="mt-1 text-xs text-slate-500">Sponsor: {sponsor ? `${sponsor.name} (${sponsor.rank})` : "Top of demo hierarchy"}</p></div></div>
    <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">{[["Direct Team", fmt.format(children.length)], ["Total Downline", fmt.format(descendantsCount(associate.id))], ["Direct Sales", money(directRecordsSales(associate.id))], ["Team Sales", money(teamSales(associate.id))]].map(([label, value]) => <div key={label} className="rounded-lg bg-slate-50 p-2.5"><p className="text-[10px] text-slate-500">{label}</p><p className="mt-1 text-sm font-bold text-slate-900">{value}</p></div>)}</div>
    <div className="mt-3 rounded-lg border border-blue-100 bg-blue-50/60 p-3"><div className="flex justify-between gap-2 text-xs"><strong>Target achievement</strong><span>{achievement}%</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-green-600" style={{ width: `${achievement}%` }} /></div><p className="mt-2 text-[11px] text-slate-600">Assigned: {money(teamTarget)} · Achieved sales: {money(associate.achievedSales)}</p></div>
  </Panel>;
}

function TargetSections({ targets, onCreate, canCreateTargets }: { targets: DemoTarget[]; onCreate: (target: DemoTarget) => void; canCreateTargets: boolean }) {
  const [associateId, setAssociateId] = useState("");
  const [targetSales, setTargetSales] = useState("");
  const [targetPlots, setTargetPlots] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const create = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError(""); setNotice("");
    const selected = demoAssociates.find((item) => item.id === associateId);
    const sales = Number(targetSales); const plots = Number(targetPlots);
    if (!selected || !Number.isFinite(sales) || sales <= 0 || !Number.isInteger(plots) || plots <= 0) { setError("Choose an associate and enter positive target sales and plot counts."); return; }
    onCreate({ id: `demo-target-${Date.now()}`, associateId, periodStart: "2026-10-01", periodEnd: "2027-03-31", targetPlotCount: plots, achievedPlotCount: 0, targetSales: sales, achievedSales: 0, incentivePerPlot: 3000, status: "IN_PROGRESS" });
    setNotice("Demo target added locally for this page session; it was not saved to the backend."); setAssociateId(""); setTargetSales(""); setTargetPlots("");
  };
  return <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">
    <Panel title="Target & Achievement · Oct 2026 – Mar 2027" icon="targets"><div className="overflow-x-auto"><table className="w-full min-w-[500px] text-left text-xs"><thead><tr className="bg-blue-50 text-slate-800"><th scope="col" className="px-3 py-2">Associate</th><th scope="col" className="px-3 py-2">Target</th><th scope="col" className="px-3 py-2">Achieved</th><th scope="col" className="px-3 py-2">Progress</th><th scope="col" className="px-3 py-2">Status</th></tr></thead><tbody className="divide-y divide-slate-100">{targets.map((target) => { const person = demoAssociates.find((item) => item.id === target.associateId)!; const progress = percent(target.achievedSales, target.targetSales); return <tr key={target.id}><td className="px-3 py-2"><strong>{person.name}</strong><span className="block text-[10px] text-slate-500">{person.sgId} · {person.rank}</span></td><td className="px-3 py-2">{money(target.targetSales)} · {target.targetPlotCount} plots</td><td className="px-3 py-2">{money(target.achievedSales)} · {target.achievedPlotCount}</td><td className="px-3 py-2"><div className="h-2 min-w-14 rounded-full bg-slate-200"><div className="h-2 rounded-full bg-green-600" style={{ width: `${progress}%` }} /></div><span className="text-[10px]">{progress}%</span></td><td className="px-3 py-2"><span className="rounded-full bg-green-100 px-2 py-1 text-[10px] font-bold text-green-800">{target.status.replaceAll("_", " ")}</span></td></tr>; })}</tbody></table></div></Panel>
    <Panel title="Target Assignment & Sales Incentive" icon="award"><div className="rounded-lg border border-green-100 bg-green-50 p-3"><p className="text-xs text-green-900">Demo incentive policy</p><p className="mt-1 text-2xl font-extrabold text-green-800">₹3,000 <span className="text-sm font-semibold">per eligible plot</span></p><p className="mt-1 text-xs text-green-900">Illustrative only. Individual six-month sales target: 10 eligible sales.</p></div>
      {canCreateTargets ? <form onSubmit={create} className="mt-3 space-y-2 rounded-lg border border-blue-100 p-3"><p className="text-xs font-semibold text-slate-800">Add demo target assignment</p><div className="grid grid-cols-1 gap-2 sm:grid-cols-3"><label className="text-[11px] font-semibold text-slate-600 sm:col-span-3">Associate<select required value={associateId} onChange={(event) => setAssociateId(event.target.value)} className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-2 text-sm"><option value="">Select associate</option>{demoAssociates.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.sgId}</option>)}</select></label><label className="text-[11px] font-semibold text-slate-600">Target sales<input required min="1" type="number" value={targetSales} onChange={(event) => setTargetSales(event.target.value)} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-2 text-sm" /></label><label className="text-[11px] font-semibold text-slate-600">Target plots<input required min="1" step="1" type="number" value={targetPlots} onChange={(event) => setTargetPlots(event.target.value)} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-2 text-sm" /></label></div><button type="submit" className="rounded-lg bg-primary px-3 py-2 text-xs font-bold text-white">Add demo target</button>{error && <p role="alert" className="text-xs text-rose-700">{error}</p>}{notice && <p role="status" className="text-xs text-green-800">{notice}</p>}</form> : <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">Target assignment is read-only for Admin. Demo target creation is limited to Super Admin; server permissions remain authoritative.</p>}
    </Panel>
  </div>;
}

export default function HierarchyTargetsPage({ canCreateTargets }: { canCreateTargets: boolean }) {
  const [activeTab, setActiveTab] = useState("Hierarchy Overview");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(roots[0]?.id ?? "");
  const [expanded, setExpanded] = useState(() => new Set(roots.map((item) => item.id)));
  const [targets, setTargets] = useState<DemoTarget[]>(() => demoTargets.map((item) => ({ ...item })));
  const selected = demoAssociates.find((item) => item.id === selectedId) ?? demoAssociates[0];
  const totalSales = useMemo(() => demoAssociates.reduce((sum, item) => sum + associateSales(item.id), 0), []);
  const targetCount = targets.length;
  const achievers = targets.filter((item) => percent(item.achievedSales, item.targetSales) >= 100).length;
  const teamCount = demoAssociates.length;
  const toggleExpanded = (id: string) => setExpanded((current) => { const next = new Set(current); if (next.has(id)) next.delete(id); else next.add(id); return next; });
  const tabs = ["Hierarchy Overview", "Team Structure", "Target & Achievement", "Rank Progression", "Team Performance"];
  const assign = (target: DemoTarget) => setTargets((current) => [target, ...current]);
  const rankRows = ["PA", "SPA", "TM", "AGM", "BM", "RBM", "ZBM", "EBP", "CBP"].map((rank) => ({ rank, count: demoAssociates.filter((item) => item.rank === rank).length, active: demoAssociates.filter((item) => item.rank === rank && item.status === "ACTIVE").length }));
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-950"><CommissionDataSourceBadge source="demo" /><span>Hierarchy, associate performance, and target-achievement details are illustrative. No Admin/Super Admin hierarchy list API is available.</span></div>
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5"><Metric label="Total Associates" value={fmt.format(teamCount)} icon="team" /><Metric label="Active Hierarchies" value={fmt.format(roots.length)} icon="hierarchy" tone="green" /><Metric label="Associates with Target" value={fmt.format(targetCount)} icon="targets" tone="amber" /><Metric label="Target Achievers" value={`${fmt.format(achievers)} (${teamCount ? Math.round(achievers / teamCount * 100) : 0}%)`} icon="award" tone="purple" /><Metric label="Total Team Sales" value={money(totalSales)} icon="sales" /></div>
    <nav role="tablist" aria-label="Hierarchy and targets sections" className="flex min-w-0 overflow-x-auto rounded-xl border border-blue-100 bg-white shadow-sm">{tabs.map((tab) => <button key={tab} type="button" role="tab" aria-selected={tab === activeTab} onClick={() => setActiveTab(tab)} className={`shrink-0 border-b-2 px-4 py-3 text-xs font-semibold sm:text-sm ${tab === activeTab ? "border-primary text-primary" : "border-transparent text-slate-600 hover:text-slate-900"}`}>{tab}</button>)}</nav>
    <div role="tabpanel" className="space-y-4">
      {(activeTab === "Hierarchy Overview" || activeTab === "Team Structure") && <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-[minmax(300px,.95fr)_minmax(0,1.55fr)]"><Panel title="Associate Hierarchy Tree" icon="hierarchy" action={<span className="text-[10px] text-slate-500">Expand/collapse teams</span>}><label className="mb-3 block"><span className="sr-only">Search associates by name or SG ID</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by Associate Name / SG ID" className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" /></label><ul className="space-y-2">{roots.map((root) => <HierarchyNode key={root.id} associate={root} selectedId={selectedId} setSelectedId={setSelectedId} expanded={expanded} toggleExpanded={toggleExpanded} search={search.trim()} />)}</ul><p className="mt-3 text-[10px] text-slate-500">Sponsor links and figures are illustrative demo data.</p></Panel><ProfilePanel associate={selected} /></div>}
      {(activeTab === "Hierarchy Overview" || activeTab === "Target & Achievement") && <TargetSections targets={targets} onCreate={assign} canCreateTargets={canCreateTargets} />}
      {(activeTab === "Hierarchy Overview" || activeTab === "Rank Progression") && <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2"><Panel title="Rank & Promotion Progression" icon="award"><div className="flex flex-wrap gap-1.5">{["PA", "SPA", "TM", "AGM", "BM", "RBM", "ZBM", "EBP", "CBP"].map((rank, index) => <span key={rank} className="contents"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${rank === selected.rank ? "bg-primary text-white" : "bg-blue-50 text-blue-800"}`}>{rank}</span>{index < 8 && <span aria-hidden="true" className="py-1 text-slate-400">→</span>}</span>)}</div><dl className="mt-4 divide-y divide-slate-100 text-sm">{[["Selected Associate", `${selected.name} (${selected.sgId})`], ["Current Rank", selected.rank], ["Next Rank", rankNext[selected.rank] ?? "Top rank"], ["Review Period", "Oct 2026 – Mar 2027 (Demo)"], ["Sales Achievement", `${percent(selected.achievedSales, selected.targetSales)}% of individual target`]].map(([label, value]) => <div key={label} className="flex justify-between gap-3 py-2"><dt className="text-slate-600">{label}</dt><dd className="text-right font-semibold text-slate-900">{value}</dd></div>)}</dl></Panel><Panel title="Team Composition" icon="team"><div className="overflow-x-auto"><table className="w-full min-w-[360px] text-left text-xs"><thead><tr className="bg-blue-50"><th scope="col" className="px-3 py-2">Role</th><th scope="col" className="px-3 py-2">Total</th><th scope="col" className="px-3 py-2">Active</th><th scope="col" className="px-3 py-2">Eligible Next Rank</th></tr></thead><tbody className="divide-y divide-slate-100">{rankRows.filter((row) => row.count).map((row) => <tr key={row.rank}><td className="px-3 py-2 font-semibold">{row.rank}</td><td className="px-3 py-2">{row.count}</td><td className="px-3 py-2">{row.active}</td><td className="px-3 py-2">{row.rank === selected.rank ? directChildren(selected.id).length : 0}</td></tr>)}</tbody></table></div></Panel></div>}
      {activeTab === "Team Performance" && <div className="grid grid-cols-1 gap-4 xl:grid-cols-2"><Panel title="Team Sales Summary" icon="sales"><dl className="divide-y divide-slate-100 text-sm">{[["Selected Associate direct sales", money(associateSales(selected.id))], ["Selected Associate total team sales", money(teamSales(selected.id))], ["All demo team sales", money(totalSales)], ["Direct team members", fmt.format(directChildren(selected.id).length)], ["Total downline", fmt.format(descendantsCount(selected.id))]].map(([label, value]) => <div key={label} className="flex justify-between gap-3 py-3"><dt className="text-slate-600">{label}</dt><dd className="font-bold text-slate-900">{value}</dd></div>)}</dl></Panel><ProfilePanel associate={selected} /></div>}
    </div>
  </div>;
}
