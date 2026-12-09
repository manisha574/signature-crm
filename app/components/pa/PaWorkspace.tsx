"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { formatCurrency } from "../../lib/mock-data";
import { paWorkspace, type PaRow, type PaWorkspaceDefinition } from "../../lib/pa-workspace-data";
import type { DashboardConfig } from "../../lib/dashboards/types";
import { Icon } from "../icons";
import DataTable from "../DataTable";
import SectionCard from "../SectionCard";
import StatCard from "../StatCard";
import StatusPill from "../StatusPill";

function SampleNote({ children }: { children: string }) {
  return <div className="rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs text-blue-900"><strong>Sample data:</strong> {children}</div>;
}

function PageBanner({ page }: { page: PaWorkspaceDefinition }) {
  return <header className="flex min-h-24 flex-wrap items-center gap-4 rounded-card bg-banner px-5 py-4 sm:px-7">
    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white/60 text-primary"><Icon name={page.icon} className="h-8 w-8" /></span>
    <div className="min-w-0 flex-1"><h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">{page.title}</h1><p className="mt-0.5 text-sm text-slate-700 sm:text-base">{page.subtitle}</p></div>
    {page.addLabel && <button type="button" title="Creation form integration is not part of this UI preview" className="inline-flex min-h-11 items-center gap-2 rounded-control bg-primary px-4 py-2 font-semibold text-white shadow-sm hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"><span className="text-xl leading-none" aria-hidden="true">+</span>{page.addLabel}</button>}
  </header>;
}

function FilterBar({ page, rows, onRows }: { page: PaWorkspaceDefinition; rows: PaRow[]; onRows: (rows: PaRow[]) => void }) {
  const [query, setQuery] = useState("");
  const [project, setProject] = useState("All Projects");
  const [status, setStatus] = useState("All Status");
  const [moreOpen, setMoreOpen] = useState(false);
  const projects = [...new Set(rows.map((row) => String(row.project ?? "")).filter(Boolean))];
  const filtered = useMemo(() => rows.filter((row) => {
    const textMatch = !query || Object.values(row).join(" ").toLowerCase().includes(query.toLowerCase());
    const projectMatch = project === "All Projects" || row.project === project;
    const statusMatch = status === "All Status" || row.status === status;
    return textMatch && projectMatch && statusMatch;
  }), [rows, query, project, status]);
  useEffect(() => onRows(filtered), [filtered, onRows]);
  return <div className="rounded-card border border-card-border bg-white p-3 shadow-[0_1px_3px_rgba(15,23,42,0.08)] sm:p-4">
    <div className="grid min-w-0 gap-3 md:grid-cols-[minmax(220px,1.5fr)_minmax(140px,1fr)_minmax(140px,1fr)_auto]">
      <label className="relative block"><span className="sr-only">Search</span><Icon name="list" className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={page.searchPlaceholder} className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-3 text-sm outline-none transition focus:border-amber-600 focus:ring-2 focus:ring-amber-200" /></label>
      {page.projectFilter && <label className="flex items-center gap-2 text-sm font-medium text-slate-700"><span className="shrink-0">Project:</span><select value={project} onChange={(event) => setProject(event.target.value)} className="h-11 min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-sm"><option>All Projects</option>{projects.map((name) => <option key={name}>{name}</option>)}</select></label>}
      {page.statusFilter && <label className="flex items-center gap-2 text-sm font-medium text-slate-700"><span className="shrink-0">Status:</span><select value={status} onChange={(event) => setStatus(event.target.value)} className="h-11 min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-sm"><option>All Status</option>{[...new Set(rows.map((row) => row.status).filter(Boolean))].map((value) => <option key={value}>{value}</option>)}</select></label>}
      <button type="button" aria-expanded={moreOpen} onClick={() => setMoreOpen((value) => !value)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue-50 px-4 font-semibold text-primary hover:bg-blue-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"><Icon name="reports" className="h-4 w-4" />More Filters</button>
    </div>
    {moreOpen && <div className="mt-3 rounded-lg border border-blue-100 bg-blue-50 p-3 text-sm text-slate-700">Additional filters can be added when the corresponding data fields are available.</div>}
  </div>;
}

function TablePanel({ page, rows }: { page: PaWorkspaceDefinition; rows: PaRow[] }) {
  if (!page.columns || !page.rows) return null;
  const columns = page.columns.map((column) => ({
    key: column.key,
    label: column.label,
    render: (row: PaRow) => {
      if (column.key === "status" && row.status) return <StatusPill status={row.status} />;
      if (column.money) return formatCurrency(Number(row[column.key] ?? 0));
      return String(row[column.key] ?? "—");
    },
  }));
  const filtered = rows;
  return <SectionCard title={page.title} icon={page.icon}>
    <DataTable rows={filtered} columns={columns} rowKey={(row) => row.id} emptyLabel={`No ${page.title.toLowerCase()} found.`} minWidth={page.title === "EMI Management" ? "1180px" : "960px"} />
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm text-slate-600"><span>Showing {filtered.length ? 1 : 0} – {filtered.length} of {page.rows.length}</span><nav aria-label={`${page.title} pagination`} className="flex items-center gap-2"><button type="button" aria-label="Previous page" className="rounded px-2 py-1 text-slate-500">‹</button><span aria-current="page" className="rounded-md bg-primary px-3 py-1.5 font-semibold text-white">1</span><button type="button" aria-label="Next page" className="rounded px-2 py-1 text-slate-500">›</button></nav></div>
  </SectionCard>;
}

function TargetsOverview() {
  return <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
    <SectionCard title="Promotion Progress" icon="award"><div className="grid gap-4 sm:grid-cols-[1fr_auto]"><div><p className="text-2xl font-extrabold text-slate-950">PA <span className="text-primary">→ SPA</span></p><p className="text-sm text-slate-600">Promotion to Senior Property Advisor</p><p className="mt-5 font-semibold">Target: 10 eligible sales in 6 months</p><div className="mt-2 flex items-center gap-3"><div className="h-3 flex-1 rounded-full bg-slate-200"><div className="h-3 w-1/2 rounded-full bg-green-600" /></div><strong className="whitespace-nowrap text-green-700">5 / 10 Sales (50%)</strong></div><p className="mt-3 text-sm text-slate-600">Review Period: 01 Oct 2026 – 31 Mar 2027 (6 Months)</p></div><div className="rounded-xl bg-green-50 p-4 text-sm sm:max-w-48"><strong className="text-base">Promotion Target</strong><p className="mt-2">Complete minimum 10 eligible sales within 6 months.</p></div></div></SectionCard>
    <SectionCard title="Target Summary" icon="reports"><dl className="divide-y divide-slate-100">{[["Target Sales (6 Months)", "10"], ["Achieved Sales", "5"], ["Remaining Sales", "5"], ["Target Achievement", "50%"]].map(([label, value]) => <div key={label} className="flex justify-between py-2"><dt>{label}</dt><dd className="font-bold">{value}</dd></div>)}</dl></SectionCard>
    <SectionCard title="Promotion Criteria (PA → SPA)" icon="approval"><ul className="space-y-2 text-sm"><li className="flex gap-2"><Icon name="checkCircle" className="h-5 w-5 shrink-0 text-green-600" />Complete minimum 10 eligible sales within 6 months.</li><li className="flex gap-2"><Icon name="checkCircle" className="h-5 w-5 shrink-0 text-green-600" />Maintain regular business activity.</li></ul></SectionCard>
    <div className="rounded-card border border-green-100 bg-green-50 p-5"><h2 className="text-lg font-bold">Sales Incentive</h2><strong className="mt-1 block text-3xl text-green-700">₹ 3,000</strong><p className="mt-1 text-sm">per eligible plot sold, when 100% individual sales target is achieved.</p></div>
  </div>;
}

type TeamTreeTab = "customers" | "investors";

function BriefcaseIcon({ className = "h-10 w-10" }: { className?: string }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}><rect x="3" y="7" width="18" height="14" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" /></svg>;
}

function TeamOverview({ onSummaryOpen }: { onSummaryOpen: (tab: TeamTreeTab) => void }) {
  return <div className="grid min-w-0 gap-5 lg:grid-cols-[1.55fr_1fr]">
    <SectionCard title="Associate Hierarchy" icon="hierarchy">
      <div className="mx-auto max-w-3xl">
        <article className="relative flex min-h-32 items-center gap-4 rounded-2xl border border-blue-200 bg-blue-50/80 p-4 pr-28 shadow-sm sm:gap-5 sm:p-5 sm:pr-32">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-4 border-white bg-blue-100 text-primary shadow-sm sm:h-20 sm:w-20"><Icon name="team" className="h-10 w-10 sm:h-12 sm:w-12" /></span>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-lg font-extrabold text-slate-950 sm:text-xl">SPA Ravi Kumar</h3>
            <p className="mt-1 inline-flex rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-slate-800 sm:text-sm">Senior Property Advisor (SPA)</p>
            <div className="mt-2 grid gap-x-5 gap-y-1 text-xs text-slate-700 sm:grid-cols-2 sm:text-sm"><span className="flex items-center gap-2"><span aria-hidden="true">☎</span>+91 98765 12345</span><span className="flex items-center gap-2"><Icon name="approval" className="h-4 w-4" />Associate Code: SPA012</span></div>
          </div>
          <span className="absolute right-0 top-0 rounded-bl-xl rounded-tr-2xl bg-primary px-3 py-2 text-xs font-bold text-white sm:text-sm">Your Upline</span>
        </article>

        <div aria-hidden="true" className="mx-auto h-8 w-0.5 bg-primary" />

        <article className="relative flex min-h-32 items-center gap-4 rounded-2xl border-2 border-primary bg-blue-50 p-4 pr-20 shadow-[0_3px_12px_rgba(37,99,235,0.12)] sm:gap-5 sm:p-5 sm:pr-24">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-4 border-white bg-sky-100 text-primary shadow-sm sm:h-20 sm:w-20"><Icon name="team" className="h-10 w-10 sm:h-12 sm:w-12" /></span>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-lg font-extrabold text-slate-950 sm:text-xl">UAT PA 01</h3>
            <p className="mt-1 inline-flex rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-slate-800 sm:text-sm">Property Associate (PA)</p>
            <div className="mt-2 grid gap-x-5 gap-y-1 text-xs text-slate-700 sm:grid-cols-2 sm:text-sm"><span className="flex items-center gap-2"><span aria-hidden="true">☎</span>+91 98765 43210</span><span className="flex items-center gap-2"><Icon name="approval" className="h-4 w-4" />Associate Code: PA001</span></div>
          </div>
          <span className="absolute right-3 top-3 rounded-full bg-green-600 px-3 py-1 text-sm font-bold text-white">You</span>
        </article>

        <div aria-hidden="true" className="relative mx-auto h-8 max-w-[64%] border-t-2 border-primary"><span className="absolute -top-8 left-1/2 h-8 w-0.5 -translate-x-1/2 bg-primary" /><span className="absolute -top-px left-1/4 h-8 w-0.5 bg-primary" /><span className="absolute -top-px right-1/4 h-8 w-0.5 bg-primary" /></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={() => onSummaryOpen("customers")} className="flex min-h-24 min-w-0 items-center gap-4 rounded-2xl border border-green-200 bg-green-50 p-4 text-left shadow-sm transition hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600" aria-label="Show customer list">
            <Icon name="customers" className="h-10 w-10 shrink-0 text-green-700" /><span className="min-w-0 flex-1"><strong className="block text-base text-slate-950 sm:text-lg">Customers</strong><b className="block text-2xl leading-tight text-slate-950">3</b></span><Icon name="arrowRight" className="h-6 w-6 shrink-0 text-slate-900" />
          </button>
          <button type="button" onClick={() => onSummaryOpen("investors")} className="flex min-h-24 min-w-0 items-center gap-4 rounded-2xl border border-violet-200 bg-violet-50 p-4 text-left shadow-sm transition hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600" aria-label="Show investor list">
            <BriefcaseIcon /><span className="min-w-0 flex-1"><strong className="block text-base text-slate-950 sm:text-lg">Investors</strong><b className="block text-2xl leading-tight text-slate-950">1</b></span><Icon name="arrowRight" className="h-6 w-6 shrink-0 text-slate-900" />
          </button>
        </div>
      </div>
    </SectionCard>

    <div className="space-y-5">
      <SectionCard title="My Team Summary" icon="approval">
        <dl className="divide-y divide-slate-200">
          {[["My Upline", "SPA Ravi Kumar", "team"], ["My Level", "PA (Property Associate)", "approval"], ["Referred On", "01 Oct 2026", "bookings"]].map(([label, value, icon]) => <div key={label} className="grid min-h-16 grid-cols-[minmax(112px,0.9fr)_1.1fr] items-center gap-3"><dt className="flex h-full items-center gap-2 rounded-lg bg-blue-50 px-3 text-sm font-semibold text-slate-800"><Icon name={icon as "team" | "approval" | "bookings"} className="h-5 w-5 shrink-0 text-primary" />{label}</dt><dd className="text-sm font-medium text-slate-900 sm:text-base">{value}</dd></div>)}
        </dl>
      </SectionCard>
      <section className="overflow-hidden rounded-card border border-amber-200 bg-amber-50 shadow-[0_1px_3px_rgba(15,23,42,0.08)]">
        <header className="flex items-center gap-3 border-b border-amber-100 bg-amber-100/70 px-5 py-4"><Icon name="hierarchy" className="h-6 w-6 shrink-0 text-amber-600" /><h2 className="text-lg font-bold tracking-tight text-slate-950">Hierarchy Rule <span className="font-medium">(For Your Role)</span></h2></header>
        <ul className="space-y-3 p-5 text-sm leading-5 text-slate-900 sm:text-base">
          <li className="flex items-start gap-3"><Icon name="checkCircle" className="mt-0.5 h-6 w-6 shrink-0 text-green-600" /><span>You can add Customers.</span></li>
          <li className="flex items-start gap-3"><Icon name="checkCircle" className="mt-0.5 h-6 w-6 shrink-0 text-green-600" /><span>You can add Investors.</span></li>
          <li className="flex items-start gap-3"><Icon name="close" className="mt-0.5 h-6 w-6 shrink-0 text-red-600" /><span>You cannot refer or create any Associate (e.g., PA, SPA, TM, etc.).</span></li>
        </ul>
      </section>
    </div>
  </div>;
}

type TeamTreeRow = { id: string; name: string; mobile: string; projectPlot?: string; addedOn: string; status: "Active" | "Inactive" | "Pending" };

function TeamTreeWorkspace({ page }: { page: PaWorkspaceDefinition }) {
  const [activeTab, setActiveTab] = useState<TeamTreeTab>("customers");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const tableRef = useRef<HTMLElement>(null);
  const customers: TeamTreeRow[] = (page.rows ?? []).map((row) => ({
    id: row.id,
    name: String(row.name),
    mobile: String(row.mobile),
    projectPlot: String(row.project),
    addedOn: String(row.added),
    status: row.status === "Pending" ? "Pending" : "Active",
  }));
  // Keep investor project and investment details out of the PA view until associate visibility is confirmed.
  const investors: TeamTreeRow[] = [{ id: "INV-0001", name: "Meera Nair", mobile: "+91 98765 55667", addedOn: "22 Oct 2026", status: "Active" }];
  const allRows = activeTab === "customers" ? customers : investors;
  const totalCount = allRows.length;

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 200);
    return () => window.clearTimeout(timer);
  }, [search]);

  const filteredRows = useMemo(() => {
    const normalized = debouncedSearch.toLowerCase();
    const digits = debouncedSearch.replace(/\D/g, "");
    if (!normalized) return allRows;
    return allRows.filter((row) => row.name.toLowerCase().includes(normalized) || (digits.length > 0 && row.mobile.replace(/\D/g, "").includes(digits)));
  }, [allRows, debouncedSearch]);

  const pageSize = 10;
  const pageCount = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const visibleRows = filteredRows.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const activeTabId = `team-tree-${activeTab}-tab`;

  function selectTab(tab: TeamTreeTab) {
    setActiveTab(tab);
    setSearch("");
    setDebouncedSearch("");
    setCurrentPage(1);
  }

  function openSummary(tab: TeamTreeTab) {
    selectTab(tab);
    tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleTabKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const nextTab = activeTab === "customers" ? "investors" : "customers";
    selectTab(nextTab);
    document.getElementById(`team-tree-${nextTab}-tab`)?.focus();
  }

  return <>
    <TeamOverview onSummaryOpen={openSummary} />
    <p className="-mb-3 text-xs text-slate-500">Sample data. Figures and names are illustrative.</p>
    <div className="flex min-w-0 flex-col gap-3 md:flex-row md:items-end md:justify-between">
      <div role="tablist" aria-label="Team members" className="flex max-w-full overflow-x-auto rounded-t-xl border-b border-blue-200">
        <button id="team-tree-customers-tab" type="button" role="tab" aria-selected={activeTab === "customers"} aria-controls="team-tree-panel" tabIndex={activeTab === "customers" ? 0 : -1} onClick={() => selectTab("customers")} onKeyDown={handleTabKeyDown} className={`inline-flex min-h-12 shrink-0 items-center gap-2 rounded-t-xl px-5 text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary sm:px-7 ${activeTab === "customers" ? "bg-primary text-white" : "bg-blue-50 text-slate-900 hover:bg-blue-100"}`}><Icon name="customers" className="h-5 w-5" />Customers ({customers.length})</button>
        <button id="team-tree-investors-tab" type="button" role="tab" aria-selected={activeTab === "investors"} aria-controls="team-tree-panel" tabIndex={activeTab === "investors" ? 0 : -1} onClick={() => selectTab("investors")} onKeyDown={handleTabKeyDown} className={`inline-flex min-h-12 shrink-0 items-center gap-2 rounded-t-xl px-5 text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary sm:px-7 ${activeTab === "investors" ? "bg-primary text-white" : "bg-blue-50 text-slate-900 hover:bg-blue-100"}`}><BriefcaseIcon className="h-5 w-5" />Investors ({investors.length})</button>
      </div>
      <label className="relative block w-full md:max-w-sm">
        <span className="sr-only">Search active team list by name or mobile number</span>
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-600"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></svg>
        <input type="search" value={search} onChange={(event) => { setSearch(event.target.value); setCurrentPage(1); }} placeholder="Search by name or mobile..." className="h-11 w-full rounded-full border border-blue-200 bg-white pl-10 pr-4 text-sm text-slate-900 shadow-sm outline-none placeholder:text-slate-500 focus:border-primary focus:ring-2 focus:ring-blue-200" />
      </label>
    </div>

    <section ref={tableRef} id="team-tree-panel" role="tabpanel" aria-labelledby={activeTabId} tabIndex={0} className="min-w-0 scroll-mt-4 overflow-hidden rounded-card border border-blue-200 bg-white p-3 shadow-[0_1px_4px_rgba(15,23,42,0.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:p-4">
      <div className="w-full min-w-0 overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left text-sm text-slate-900">
          <thead><tr className="bg-banner text-[13px] font-bold text-slate-950">
            <th scope="col" className="rounded-l-lg px-3 py-2.5">#</th>
            <th scope="col" className="px-3 py-2.5">{activeTab === "customers" ? "Customer Name" : "Investor Name"}</th>
            <th scope="col" className="px-3 py-2.5">Mobile Number</th>
            {activeTab === "customers" && <th scope="col" className="px-3 py-2.5">Project / Plot</th>}
            <th scope="col" className="px-3 py-2.5">Added On</th><th scope="col" className="px-3 py-2.5">Status</th><th scope="col" className="rounded-r-lg px-3 py-2.5">Actions</th>
          </tr></thead>
          <tbody className="divide-y divide-slate-100">
            {visibleRows.map((row, index) => <tr key={row.id}>
              <td className="px-3 py-3 tabular-nums">{(currentPage - 1) * pageSize + index + 1}</td>
              <td className="px-3 py-3 font-semibold">{row.name}</td>
              <td className="px-3 py-3"><span className="inline-flex items-center gap-2 whitespace-nowrap"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-slate-700"><rect x="6" y="2.5" width="12" height="19" rx="2" /><path d="M10 5h4m-3 13h2" /></svg>{row.mobile}</span></td>
              {activeTab === "customers" && <td className="px-3 py-3">{row.projectPlot}</td>}
              <td className="px-3 py-3 whitespace-nowrap">{row.addedOn}</td>
              <td className="px-3 py-3">{row.status === "Active" ? <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700"><svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5"><path d="m4 10 4 4 8-8" /></svg>Active</span> : row.status === "Pending" ? <StatusPill status="Pending" /> : <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">Inactive</span>}</td>
              <td className="px-3 py-3"><button type="button" aria-label={`View ${row.name}`} className="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-blue-300 bg-white px-2.5 text-sm font-semibold text-primary transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="M2.5 12s3.4-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.4 6.5-9.5 6.5S2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="2.5" /></svg>View</button></td>
            </tr>)}
            {visibleRows.length === 0 && <tr><td colSpan={activeTab === "customers" ? 7 : 6} className="px-3 py-10 text-center text-slate-500">{debouncedSearch ? `No results for '${debouncedSearch}'` : `No ${activeTab} found`}</td></tr>}
          </tbody>
        </table>
      </div>
      {totalCount > pageSize && <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm text-slate-600"><span>Showing {filteredRows.length ? (currentPage - 1) * pageSize + 1 : 0} – {Math.min(currentPage * pageSize, filteredRows.length)} of {filteredRows.length}</span><nav aria-label={`${activeTab} pagination`} className="flex items-center gap-2"><button type="button" aria-label="Previous page" disabled={currentPage <= 1} onClick={() => setCurrentPage((pageNumber) => Math.max(1, pageNumber - 1))} className="rounded px-2 py-1 text-slate-600 disabled:opacity-40">‹</button><span aria-current="page" className="rounded-md bg-primary px-3 py-1.5 font-semibold text-white">{currentPage}</span><button type="button" aria-label="Next page" disabled={currentPage >= pageCount} onClick={() => setCurrentPage((pageNumber) => Math.min(pageCount, pageNumber + 1))} className="rounded px-2 py-1 text-slate-600 disabled:opacity-40">›</button></nav></div>}
    </section>
  </>;
}

function ProfileOverview() {
  const [activeTab, setActiveTab] = useState<"profile" | "security" | "notifications" | "preferences">("profile");
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [notifications, setNotifications] = useState({ bookings: true, commission: true, targets: true });
  const [language, setLanguage] = useState("English");
  const [theme, setTheme] = useState("Light");
  const tabs = [
    { id: "profile" as const, label: "My Profile", icon: "team" as const },
    { id: "security" as const, label: "Account & Security", icon: "approval" as const },
    { id: "notifications" as const, label: "Notifications", icon: "bookings" as const },
    { id: "preferences" as const, label: "Preferences", icon: "settings" as const },
  ];

  return <div className="space-y-5">
    <div role="tablist" aria-label="Profile settings" className="grid grid-cols-2 gap-2 xl:grid-cols-4">
      {tabs.map((tab) => <button key={tab.id} id={`profile-${tab.id}-tab`} type="button" role="tab" aria-selected={activeTab === tab.id} aria-controls="profile-settings-panel" tabIndex={activeTab === tab.id ? 0 : -1} onClick={() => setActiveTab(tab.id)} onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        const currentIndex = tabs.findIndex((item) => item.id === activeTab);
        const nextIndex = (currentIndex + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length;
        setActiveTab(tabs[nextIndex].id);
        document.getElementById(`profile-${tabs[nextIndex].id}-tab`)?.focus();
      }} className={`flex min-h-12 items-center justify-center gap-2 rounded-control border px-3 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:text-base ${activeTab === tab.id ? "border-primary bg-primary text-white" : "border-blue-200 bg-blue-50 text-slate-900 hover:bg-blue-100"}`}><Icon name={tab.icon} className="h-5 w-5 shrink-0" />{tab.label}</button>)}
    </div>

    <section id="profile-settings-panel" role="tabpanel" aria-labelledby={`profile-${activeTab}-tab`} tabIndex={0} className="min-w-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
      {activeTab === "profile" && <div className="grid min-w-0 gap-5 xl:grid-cols-[0.82fr_1.18fr]">
        <article className="min-w-0 overflow-hidden rounded-card border border-card-border bg-white shadow-[0_1px_4px_rgba(15,23,42,0.09)]">
          <div className="relative h-44 sm:h-48"><Image src="/login-residence.png" alt="Eco Vista residential community" fill sizes="(max-width: 1280px) 100vw, 40vw" className="object-cover" /><button type="button" aria-label="Edit profile cover (preview only)" className="absolute bottom-3 right-3 inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-white/95 px-3 py-2 text-sm font-semibold text-primary shadow-sm"><Icon name="project" className="h-4 w-4" />Edit Cover</button><span className="absolute -bottom-9 left-6 flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-sidebar text-4xl font-bold text-white shadow-sm">U</span></div>
          <div className="px-5 pb-5 pt-12 sm:px-6"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-2xl font-extrabold text-slate-950">UAT PA 01</h2><p className="mt-0.5 text-base text-slate-700">Property Associate (PA)</p></div><span className="inline-flex items-center gap-2 rounded-full bg-green-100 px-3 py-1.5 font-semibold text-green-700"><span className="h-2.5 w-2.5 rounded-full bg-green-600" />Active</span></div>
            <dl className="mt-5 divide-y divide-slate-100">{[["Associate Code", "PA001"], ["Mobile Number", "+91 98765 43210"], ["Email", "uat.pa01@signaturedevelopers.com"], ["Joining Date", "01 Oct 2026"], ["Reporting To", "Operations Team"], ["Current Level", "PA (Property Associate)"]].map(([label, value]) => <div key={label} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3 text-sm"><dt className="text-slate-600">{label}</dt><dd className="font-semibold text-slate-950">{value}</dd></div>)}</dl>
          </div>
        </article>

        <SectionCard title="My Details" icon="approval" action={<button type="button" className="rounded-lg border border-blue-300 bg-white px-3 py-1.5 text-sm font-semibold text-primary hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Edit Details</button>}>
          <div className="grid gap-x-8 md:grid-cols-2">
            <dl className="divide-y divide-slate-100">{[["Full Name", "UAT PA 01"], ["Date of Birth", "Not provided"], ["Gender", "Not provided"], ["Address", "Not provided"]].map(([label, value]) => <div key={label} className="flex min-h-11 items-center justify-between gap-3 py-2 text-sm"><dt className="text-slate-600">{label}</dt><dd className="text-right font-medium text-slate-900">{value}</dd></div>)}</dl>
            <dl className="divide-y divide-slate-100">{[["PAN Number", "Not provided"], ["Aadhaar Number", "Not provided"], ["Bank Account No.", "Not provided"], ["IFSC Code", "Not provided"]].map(([label, value]) => <div key={label} className="flex min-h-11 items-center justify-between gap-3 py-2 text-sm"><dt className="text-slate-600">{label}</dt><dd className="text-right font-medium text-slate-900">{value}</dd></div>)}</dl>
          </div>
          <p className="mt-3 text-xs text-slate-500">Personal and financial details are illustrative placeholders in this UI preview.</p>
        </SectionCard>
      </div>}

      {activeTab === "security" && <div className="grid gap-5 xl:grid-cols-2">
        <SectionCard title="Change Password" icon="approval"><p className="mb-4 text-sm text-slate-600">Update your sign-in password securely.</p><div className="space-y-4"><label className="block text-sm font-medium">Current Password<input type="password" autoComplete="current-password" placeholder="Enter current password" className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3 outline-none focus:border-primary focus:ring-2 focus:ring-blue-100" /></label><label className="block text-sm font-medium">New Password<input type="password" autoComplete="new-password" placeholder="Enter new password" className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3 outline-none focus:border-primary focus:ring-2 focus:ring-blue-100" /></label><label className="block text-sm font-medium">Confirm New Password<input type="password" autoComplete="new-password" placeholder="Confirm new password" className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3 outline-none focus:border-primary focus:ring-2 focus:ring-blue-100" /></label><button type="button" disabled className="min-h-10 rounded-lg bg-primary px-4 font-semibold text-white opacity-60">Save Password</button><p className="text-xs text-slate-500">Preview only. Password changes are not connected.</p></div></SectionCard>
        <div className="space-y-5"><SectionCard title="Login Sessions" icon="activity"><ul className="divide-y divide-slate-100"><li className="flex flex-wrap justify-between gap-2 py-3"><span><strong className="block">Current session</strong><span className="text-sm text-slate-600">This device · Current location</span></span><span className="text-sm font-semibold text-green-700">Active now</span></li><li className="flex flex-wrap justify-between gap-2 py-3"><span><strong className="block">Other sessions</strong><span className="text-sm text-slate-600">Session management preview</span></span><span className="text-sm text-slate-500">No data connected</span></li></ul></SectionCard><SectionCard title="Two-Factor Authentication (2FA)" icon="settings"><div className="flex items-center justify-between gap-4"><div><p className="font-medium">Add an extra layer of account security</p><p className="mt-1 text-sm text-slate-600">Authenticator setup is not connected.</p></div><button type="button" role="switch" aria-checked={twoFactorEnabled} onClick={() => setTwoFactorEnabled((enabled) => !enabled)} className={`relative h-7 w-12 shrink-0 rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${twoFactorEnabled ? "bg-primary" : "bg-slate-300"}`}><span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${twoFactorEnabled ? "left-6" : "left-1"}`} /></button></div><p className="mt-3 text-xs text-slate-500">Toggle is a local preview and is not saved.</p></SectionCard></div>
      </div>}

      {activeTab === "notifications" && <div className="mx-auto max-w-4xl"><SectionCard title="Notifications" icon="bookings"><p className="mb-4 text-sm text-slate-600">Choose what updates you want to receive.</p><div className="divide-y divide-slate-100">{([["bookings", "Booking & Payment Updates", "Updates about customer bookings, payment progress and receipts."], ["commission", "Commission & Payout Updates", "Updates about commission eligibility and payout status."], ["targets", "Target & Promotion Updates", "Updates about your sales target and promotion progress."]] as const).map(([key, title, description]) => <div key={key} className="flex flex-wrap items-center justify-between gap-4 py-4"><div><h3 className="font-semibold text-slate-950">{title}</h3><p className="mt-0.5 text-sm text-slate-600">{description}</p></div><button type="button" role="switch" aria-label={title} aria-checked={notifications[key]} onClick={() => setNotifications((value) => ({ ...value, [key]: !value[key] }))} className={`relative h-7 w-12 shrink-0 rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${notifications[key] ? "bg-primary" : "bg-slate-300"}`}><span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${notifications[key] ? "left-6" : "left-1"}`} /></button></div>)}</div><p className="mt-3 text-xs text-slate-500">Notification preferences are local to this preview and are not saved.</p></SectionCard></div>}

      {activeTab === "preferences" && <div className="grid gap-5 xl:grid-cols-2">
        <SectionCard title="Preferences" icon="settings"><p className="mb-4 text-sm text-slate-600">Set your app preferences.</p><label className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 py-4 text-sm font-medium">Language<select value={language} onChange={(event) => setLanguage(event.target.value)} className="h-10 min-w-40 rounded-lg border border-slate-300 bg-white px-3"><option>English</option><option>Hindi</option></select></label><fieldset className="py-4"><legend className="text-sm font-medium">Theme</legend><div className="mt-3 flex flex-wrap gap-2">{["Light", "Dark", "System"].map((option) => <button key={option} type="button" aria-pressed={theme === option} onClick={() => setTheme(option)} className={`rounded-lg border px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${theme === option ? "border-primary bg-blue-50 text-primary" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"}`}>{option}</button>)}</div></fieldset><p className="text-xs text-slate-500">Preferences are local to this preview and are not saved.</p></SectionCard>
        <SectionCard title="Support & Help" icon="activity"><p className="mb-4 text-sm text-slate-600">Get help or reach out to the admin team.</p><div className="divide-y divide-slate-100"><button type="button" className="flex w-full items-center justify-between gap-3 py-4 text-left font-medium text-slate-900 hover:text-primary"><span className="flex items-center gap-3"><Icon name="approval" className="h-5 w-5 text-primary" />Help & User Guide</span><Icon name="arrowRight" className="h-5 w-5" /></button><button type="button" className="flex w-full items-center justify-between gap-3 py-4 text-left font-medium text-slate-900 hover:text-primary"><span className="flex items-center gap-3"><Icon name="activity" className="h-5 w-5 text-primary" />Raise a Support Request</span><Icon name="arrowRight" className="h-5 w-5" /></button></div><p className="text-xs text-slate-500">Support links are visual placeholders.</p></SectionCard>
      </div>}
    </section>
  </div>;
}

export default function PaWorkspace({ pageKey, config }: { pageKey: string; config: DashboardConfig }) {
  const page = paWorkspace[pageKey];
  const [visibleRows, setVisibleRows] = useState(page?.rows ?? []);
  if (!page) return <p className="rounded-card border border-card-border bg-white p-6">This page is not available.</p>;
  return <div className="space-y-5">
    <PageBanner page={page} />
    {page.layout !== "profile" && page.layout !== "team" && <SampleNote>{page.note ?? "Screen content is populated with preview records."}</SampleNote>}
    {page.stats.length > 0 && <section aria-label={`${page.title} summary`} className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${page.stats.length >= 4 ? "xl:grid-cols-4" : "lg:grid-cols-3"}`}>{page.stats.map((item) => <StatCard key={item.label} stat={item} compact />)}</section>}
    {page.layout === "profile" ? <ProfileOverview /> : page.layout === "targets" ? <><TargetsOverview /><FilterBar page={page} rows={page.rows ?? []} onRows={setVisibleRows} /><TablePanel page={page} rows={visibleRows} /></> : page.layout === "team" ? <TeamTreeWorkspace page={page} /> : <><FilterBar page={page} rows={page.rows ?? []} onRows={setVisibleRows} /><TablePanel page={page} rows={visibleRows} /></>}
    {page.note && <p className="text-xs text-slate-500">Preview for {config.user.name}; sample data shown.</p>}
  </div>;
}
