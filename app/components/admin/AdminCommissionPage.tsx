"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Icon } from "@/app/components/icons";
import type { IconName } from "@/app/lib/mock-data";
import CommissionRulesPage from "./CommissionRulesPage";
import HierarchyTargetsPage from "./HierarchyTargetsPage";
import { demoAssociates, demoCommissionRecords, payoutTotals, commissionTotals, type DemoCommissionRecord, type DemoPayoutRequest } from "@/app/lib/commission-demo-data";
import { executePayoutItemPayment, getFinancialReportSummary, getPayoutBatches, getPayoutBatch, updatePayoutBatchStatus, previewCommission, createCommissionCalculation, setCommissionCalculationStatus, setBookingFinalPrice, getCommissionStatement, getCommissionStatementById, createCommissionStatement, setCommissionStatementStatus, type FinancialReportSummary, type PayoutBatch, type PayoutBatchDetail, type PayoutBatchStatusUpdate, type PayoutItemPaymentInput, type CommissionPreview, type CommissionCalculation, type CommissionStatement } from "@/app/lib/api";
import CommissionDataSourceBadge from "./CommissionDataSourceBadge";

export type AdminCommissionSection = "overview" | "records" | "payout-requests" | "approval-queue" | "disbursed" | "rules" | "hierarchy-targets";
type StatusFilter = "All" | "Pending" | "Generated" | "Verified" | "Approved" | "Payable" | "Paid" | "Rejected";
type Tone = "blue" | "green" | "amber" | "red" | "purple";

const titles: Record<AdminCommissionSection, string> = {
  overview: "Commission Overview", records: "Commission Records", "payout-requests": "Payout Requests",
  "approval-queue": "Approval Queue", disbursed: "Payouts (Disbursed)", rules: "Commission Rules", "hierarchy-targets": "Hierarchy & Targets",
};
const tabs: { label: string; href: string; section: AdminCommissionSection }[] = [
  { label: "Commission Overview", href: "/admin/commission", section: "overview" },
  { label: "Commission Records", href: "/admin/commission/records", section: "records" },
  { label: "Payout Requests", href: "/admin/commission/payout-requests", section: "payout-requests" },
  { label: "Approval Queue", href: "/admin/commission/approval-queue", section: "approval-queue" },
  { label: "Payouts (Disbursed)", href: "/admin/commission/disbursed", section: "disbursed" },
  { label: "Commission Rules", href: "/admin/commission/rules", section: "rules" },
  { label: "Hierarchy & Targets", href: "/admin/commission/hierarchy-targets", section: "hierarchy-targets" },
];
const toneClasses: Record<Tone, string> = { blue: "border-blue-100 bg-blue-50 text-blue-700", green: "border-green-100 bg-green-50 text-green-700", amber: "border-amber-100 bg-amber-50 text-amber-700", red: "border-rose-100 bg-rose-50 text-rose-700", purple: "border-violet-100 bg-violet-50 text-violet-700" };
const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const number = new Intl.NumberFormat("en-IN");

export function money(amount: number) { return currency.format(amount); }
function paiseToRupees(paise: number) { return money(paise / 100); }
function dateLabel(date: string | null | undefined) { return date ? new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(`${date.slice(0, 10)}T00:00:00`)) : "—"; }
function associate(id: string) { return demoAssociates.find((item) => item.id === id)!; }
function recordStatus(status: DemoCommissionRecord["status"]): StatusFilter { return status === "PENDING" ? "Pending" : status === "REJECTED" ? "Rejected" : status === "PAID" ? "Paid" : "Approved"; }
function statusLabel(status: DemoPayoutRequest["status"] | DemoCommissionRecord["status"]) { return status.replaceAll("_", " "); }

function SectionHeader({ section }: { section: AdminCommissionSection }) {
  const descriptions: Record<AdminCommissionSection, string> = {
    overview: "Track eligible commissions, approval progress and disbursed amounts across the associate network.",
    records: "Review source-linked booking, sales and commission calculation records.",
    "payout-requests": "Review payout requests and their verification and disbursement status.",
    "approval-queue": "Review verified payout batches awaiting an approval decision.",
    disbursed: "Review completed payout batches and payment references.",
    rules: "Review commission structure, policy versions, incentive targets and payout rules.",
    "hierarchy-targets": "Explore the associate tree, team performance and target progress.",
  };
  const icon: IconName = section === "rules"
    ? "settings"
    : section === "hierarchy-targets"
      ? "hierarchy"
      : section === "approval-queue"
        ? "approval"
        : section === "payout-requests" || section === "disbursed"
          ? "payments"
          : "commission";
  return <><nav aria-label="Breadcrumb" className="mb-2 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600 sm:text-sm"><Link href="/" className="hover:text-primary">Home</Link><span>›</span><Link href="/admin/commission" className="hover:text-primary">Commission &amp; Payouts</Link><span>›</span><span aria-current="page" className="text-slate-900">{titles[section]}</span></nav><header className="relative isolate overflow-hidden rounded-card border border-blue-100 bg-banner px-5 py-5 sm:px-7 sm:py-6"><div className="absolute inset-0 -z-10 bg-cover bg-center opacity-20" style={{ backgroundImage: "linear-gradient(90deg, #dbe8fb 0%, rgba(219,232,251,.72) 55%, rgba(219,232,251,.08) 100%), url('/login-residence.png')" }} /><div className="flex flex-wrap items-start justify-between gap-3"><div className="flex min-w-0 items-start gap-4"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/85 text-primary shadow-sm"><Icon name={icon} className="h-7 w-7" /></span><div className="min-w-0"><h1 className="text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl">{titles[section]}</h1><p className="mt-1 max-w-3xl text-sm leading-5 text-slate-700 sm:text-base">{descriptions[section]}</p></div></div></div></header></>;
}

function Tabs({ current }: { current: AdminCommissionSection }) { return <nav aria-label="Commission sections" className="-mb-px flex min-w-0 overflow-x-auto border-b border-blue-200">{tabs.map((tab) => <Link key={tab.section} href={tab.href} aria-current={current === tab.section ? "page" : undefined} className={`shrink-0 border-b-2 px-3 py-3 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${current === tab.section ? "border-primary text-primary" : "border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900"}`}>{tab.label}</Link>)}</nav>; }

type SummaryItem = { label: string; value: string; icon: IconName; tone: Tone; detail?: string };
function SummaryCards({ items }: { items: SummaryItem[] }) {
  const columns = items.length >= 5 ? "xl:grid-cols-5" : "xl:grid-cols-4";
  return <div className={`grid min-w-0 grid-cols-1 gap-3 min-[480px]:grid-cols-2 ${columns}`}>
    {items.map((item) => <article key={item.label} className={`flex min-h-[88px] min-w-0 items-center gap-3 rounded-xl border p-3 shadow-sm sm:gap-3.5 sm:p-4 ${toneClasses[item.tone].split(" ").slice(0, 2).join(" ")}`}>
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white sm:h-11 sm:w-11 ${toneClasses[item.tone].split(" ").at(-1)}`}><Icon name={item.icon} className="h-6 w-6" /></span>
      <div className="min-w-0 flex-1"><p className="text-xs font-medium leading-4 text-slate-700">{item.label}</p><p title={item.value} className="mt-1 truncate text-base font-extrabold leading-6 text-slate-900 sm:text-lg">{item.value}</p>{item.detail && <p className="mt-0.5 text-[11px] leading-4 text-slate-500">{item.detail}</p>}</div>
    </article>)}
  </div>;
}

function FilterRow({ search, setSearch, status, setStatus, project, setProject, from, setFrom, to, setTo, statuses = ["All", "Pending", "Approved", "Paid", "Rejected"], onReset, showProject = true }: { search: string; setSearch: (value: string) => void; status: StatusFilter; setStatus: (value: StatusFilter) => void; project: string; setProject: (value: string) => void; from: string; setFrom: (value: string) => void; to: string; setTo: (value: string) => void; statuses?: string[]; onReset?: () => void; showProject?: boolean }) {
  return <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(190px,1.6fr)_minmax(125px,.9fr)_minmax(120px,.8fr)_minmax(130px,.8fr)_minmax(130px,.8fr)_auto]"><label className="relative"><span className="sr-only">Search commission or payout records</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search ID, associate, customer…" className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs sm:text-sm" /></label>{showProject && <select aria-label="Project filter" value={project} onChange={(event) => setProject(event.target.value)} className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs sm:text-sm"><option value="All">All projects</option>{[...new Set(demoCommissionRecords.map((item) => item.project))].map((item) => <option key={item}>{item}</option>)}</select>}<select aria-label="Status filter" value={status} onChange={(event) => setStatus(event.target.value as StatusFilter)} className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs sm:text-sm">{statuses.map((item) => <option key={item}>{item}</option>)}</select><label className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-2 text-[11px] text-slate-500">From<input aria-label="Date from" type="date" value={from} onChange={(event) => setFrom(event.target.value)} className="min-w-0 flex-1 bg-transparent text-xs text-slate-700" /></label><label className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-2 text-[11px] text-slate-500">To<input aria-label="Date to" type="date" value={to} onChange={(event) => setTo(event.target.value)} className="min-w-0 flex-1 bg-transparent text-xs text-slate-700" /></label>{onReset && <button type="button" onClick={onReset} className="h-10 rounded-lg border border-blue-200 px-3 text-xs font-semibold text-primary">Reset</button>}</div>;
}

function StatusPill({ status }: { status: string }) {
  const normalized = status.toUpperCase();
  const classes = normalized.includes("PAID") ? "bg-green-100 text-green-800" : normalized.includes("APPROVED") || normalized.includes("PAYABLE") ? "bg-blue-100 text-blue-800" : normalized.includes("REJECT") ? "bg-rose-100 text-rose-800" : normalized.includes("PENDING") || normalized.includes("VERIFIED") ? "bg-amber-100 text-amber-900" : "bg-slate-100 text-slate-700";
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ${classes}`}>{statusLabel(status as DemoPayoutRequest["status"])}</span>;
}

function DataTable({ children, columns }: { children: React.ReactNode; columns: string[] }) { return <div className="overflow-x-auto rounded-lg border border-slate-200"><table className="w-full min-w-[880px] border-collapse text-left text-xs text-slate-800 sm:text-sm"><thead><tr className="bg-blue-50 text-[11px] font-bold text-slate-900 sm:text-xs">{columns.map((column) => <th key={column} scope="col" className="whitespace-nowrap px-3 py-3">{column}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{children}</tbody></table></div>; }

function PageNumbers({ total, page, setPage, pageSize, setPageSize }: { total: number; page: number; setPage: (page: number) => void; pageSize: number; setPageSize?: (pageSize: number) => void }) { const pages = Math.max(1, Math.ceil(total / pageSize)); return <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600"><span>Showing {total ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, total)} of {total} records</span><div className="flex items-center gap-2">{setPageSize && <label className="flex items-center gap-1">Rows<select value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }} className="rounded border border-slate-200 bg-white px-2 py-1.5"><option value={5}>5</option><option value={10}>10</option><option value={20}>20</option></select></label>}<button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded border border-slate-200 px-3 py-1.5 disabled:opacity-40">Previous</button><span>Page {page} of {pages}</span><button type="button" disabled={page >= pages} onClick={() => setPage(page + 1)} className="rounded border border-slate-200 px-3 py-1.5 disabled:opacity-40">Next</button></div></div>; }

function RecordDetails({ record }: { record: DemoCommissionRecord | null }) {
  if (!record) return <aside className="rounded-xl border border-blue-100 bg-white p-4 shadow-sm"><h2 className="font-bold text-slate-900">Commission Record Details</h2><p className="mt-3 text-sm text-slate-500">Select a row to inspect its booking and commission breakdown.</p></aside>;
  const person = associate(record.associateId);
  const sponsor = person.sponsorId ? associate(person.sponsorId) : null;
  return <aside className="rounded-xl border border-blue-100 bg-white p-4 shadow-sm"><h2 className="flex items-center gap-2 font-bold text-slate-900"><Icon name="list" className="h-5 w-5 text-primary" />Commission Record Details</h2><p className="mt-1 text-xs text-slate-500">Demo record · {record.id}</p><dl className="mt-3 divide-y divide-slate-100 text-xs sm:text-sm">{[["Sale ID", record.id], ["Booking ID", record.bookingId], ["Customer", record.customerName], ["Project / Plot", `${record.project} / ${record.plot}`], ["Associate", `${person.name} (${person.sgId})`], ["Rank", person.rank], ["Sponsor", sponsor?.name ?? "—"], ["Sale Value", money(record.saleValue)], ["Status", statusLabel(record.status)], ["Recorded On", dateLabel(record.date)]].map(([label, value]) => <div key={label} className="flex justify-between gap-3 py-2"><dt className="text-slate-600">{label}</dt><dd className="text-right font-semibold text-slate-900">{value}</dd></div>)}</dl><div className="mt-3 rounded-lg border border-slate-200 p-3"><h3 className="text-sm font-bold text-slate-900">Commission Breakdown</h3><div className="mt-2 space-y-2 text-xs"><p className="flex justify-between"><span>Direct ({record.directRate}%)</span><strong>{money(record.directCommission)}</strong></p><p className="flex justify-between"><span>Leadership</span><strong>{money(record.leadershipCommission)}</strong></p><p className="flex justify-between border-t border-slate-200 pt-2"><span>Total</span><strong>{money(record.commission)}</strong></p></div></div></aside>;
}

function filteredDate(date: string, from: string, to: string) { return (!from || date >= from) && (!to || date <= to); }
function matchesSearch(search: string, values: string[]) { const needle = search.trim().toLowerCase(); return !needle || values.some((value) => value.toLowerCase().includes(needle)); }
function ageLabel(date: string) {
  const days = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 86_400_000));
  return `${days} ${days === 1 ? "day" : "days"}`;
}
function ageInMilliseconds(date: string) { return Math.max(0, Date.now() - new Date(date).getTime()); }
function durationLabel(milliseconds: number) {
  const hours = milliseconds / 3_600_000;
  return hours < 24 ? `${Math.max(1, Math.round(hours))} ${Math.round(hours) === 1 ? "hour" : "hours"}` : `${(hours / 24).toFixed(1)} days`;
}

function recordCards(): SummaryItem[] {
  const totals = commissionTotals();
  return [
    { label: "Sale Records", value: number.format(demoCommissionRecords.length), icon: "list", tone: "blue" as Tone },
    { label: "Eligible Commission", value: money(totals.eligible), icon: "checkCircle", tone: "green" as Tone },
    { label: "Pending Approval", value: money(totals.pending), icon: "clock", tone: "amber" as Tone },
    { label: "Approved", value: money(totals.approved), icon: "checkCircle", tone: "green" as Tone },
    { label: "Paid (Disbursed)", value: money(totals.paid), icon: "payments", tone: "purple" as Tone },
  ];
}

function OverviewPage({ canManagePayouts, canViewGlobalReports }: { canManagePayouts: boolean; canViewGlobalReports: boolean }) {
  const totals = commissionTotals();
  const requests = payoutTotals();
  const [report, setReport] = useState<FinancialReportSummary | null>(null);
  const [reportLoading, setReportLoading] = useState(canViewGlobalReports);
  const [reportError, setReportError] = useState("");
  const loadReport = async () => {
    if (!canViewGlobalReports) return;
    setReportLoading(true);
    setReportError("");
    try {
      setReport(await getFinancialReportSummary());
    } catch (reason) {
      setReport(null);
      setReportError(reason instanceof Error ? reason.message : "Unable to load the financial summary.");
    } finally {
      setReportLoading(false);
    }
  };
  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => { if (active) void loadReport(); });
    return () => { active = false; };
  // The role is resolved by the server and does not change while this page is mounted.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canViewGlobalReports]);
  const rows = demoAssociates.map((person) => {
    const records = demoCommissionRecords.filter((record) => record.associateId === person.id);
    return { person, sales: records.reduce((sum, item) => sum + item.saleValue, 0), commission: records.reduce((sum, item) => sum + item.commission, 0), status: records.at(-1)?.status ?? "PENDING" };
  }).filter((row) => row.sales > 0);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<DemoCommissionRecord | null>(demoCommissionRecords[0]);
  const visible = rows.filter(({ person }) => matchesSearch(search, [person.name, person.sgId, person.rank])).slice((page - 1) * 5, page * 5);
  const reportHasRecords = report !== null && Object.values(report).some((value) => value > 0);
  const summarySource = reportHasRecords ? "live" : "demo";
  return <>{canViewGlobalReports && reportLoading && <div role="status" className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">Loading financial summary…</div>}
    {canViewGlobalReports && reportError && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4"><div><h2 className="font-bold text-rose-900">Financial summary unavailable</h2><p className="mt-1 text-sm text-rose-800">{reportError}</p></div><button type="button" onClick={() => void loadReport()} className="rounded-lg border border-rose-300 bg-white px-3 py-2 text-sm font-semibold text-rose-800">Retry</button></div>}
    {!reportLoading && !reportError && <section className="space-y-3"><div className="flex items-center justify-between gap-3"><h2 className="font-bold text-slate-900">{summarySource === "live" ? "Financial Summary" : "Financial Summary Preview"}</h2><CommissionDataSourceBadge source={summarySource} /></div>
      {summarySource === "live" && report ? <SummaryCards items={[
        { label: "Bookings", value: number.format(report.bookingCount), icon: "list", tone: "blue" },
        { label: "Commission Generated", value: paiseToRupees(report.commissionGeneratedPaise), icon: "team", tone: "green" },
        { label: "Approved Entitlements", value: paiseToRupees(report.commissionApprovedPaise), icon: "checkCircle", tone: "amber" },
        { label: "Paid Out", value: paiseToRupees(report.payoutPaidPaise), icon: "payments", tone: "purple" },
      ]} /> : <SummaryCards items={[{ label: "Eligible Commission", value: money(totals.eligible), icon: "team", tone: "blue" }, { label: "Approved for Payout", value: money(requests.approved), icon: "checkCircle", tone: "green" }, { label: "Pending Approval", value: money(requests.pendingApproval), icon: "clock", tone: "amber" }, { label: "Rejected / Held", value: money(requests.rejected), icon: "close", tone: "red" }, { label: "Paid (Disbursed)", value: money(requests.paid), icon: "payments", tone: "purple" }]} />}
    </section>}
    <div className="grid min-w-0 grid-cols-1 gap-4 2xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,.8fr)]"><section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><div className="mb-3 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-base font-bold text-slate-900">Associate Commission Summary</h2><div className="mt-1 flex flex-wrap items-center gap-2"><CommissionDataSourceBadge source="demo" /><span className="text-[11px] text-slate-500">Illustrative records; no commission-record list endpoint is available.</span></div></div><input aria-label="Search associates" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search associate, SG ID, rank…" className="h-10 rounded-lg border border-slate-200 px-3 text-sm" /></div><DataTable columns={["#", "Associate (SG ID)", "Rank", "Direct Sales", "Commission", "Status", "Action"]}>{visible.map(({ person, sales, commission, status }, index) => <tr key={person.id} className="hover:bg-blue-50/50"><td className="px-3 py-3">{(page - 1) * 5 + index + 1}</td><td className="px-3 py-3"><strong>{person.name}</strong><span className="block text-[11px] text-slate-500">{person.sgId}</span></td><td className="px-3 py-3">{person.rank}</td><td className="px-3 py-3">{money(sales)}</td><td className="px-3 py-3 font-bold">{money(commission)}</td><td className="px-3 py-3"><StatusPill status={status} /></td><td className="px-3 py-3"><button type="button" onClick={() => setSelected(demoCommissionRecords.find((item) => item.associateId === person.id) ?? null)} className="rounded-lg border border-blue-200 px-3 py-1.5 font-semibold text-primary">View</button></td></tr>)}</DataTable><div className="mt-3"><PageNumbers total={rows.filter(({ person }) => matchesSearch(search, [person.name, person.sgId, person.rank])).length} page={page} setPage={setPage} pageSize={5} /></div></section><div className="space-y-4"><RecordDetails record={selected} /><section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><h2 className="font-bold text-slate-900">Commission Summary · Demo Period</h2><div className="mt-3 space-y-2 text-sm">{[["Eligible", totals.eligible], ["Direct", totals.direct], ["Leadership", totals.leadership], ["Pending", totals.pending], ["Paid", totals.paid]].map(([label, amount]) => <div key={label} className="flex justify-between border-b border-slate-100 pb-2"><span className="text-slate-600">{label}</span><strong>{money(Number(amount))}</strong></div>)}</div><p className="mt-3 text-xs text-slate-500">Paid share of eligible demo commission: {totals.eligible ? `${Math.round(totals.paid / totals.eligible * 100)}%` : "0%"}</p></section>{canManagePayouts && <p className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-xs text-blue-900">Live payout batch actions are available on the Approval Queue.</p>}</div></div>
  </>;
}

function CommissionOperationsPanel({ canPreviewCommission, canManageCalculations, canSetFinalPrice, canManageStatements, isSuperAdmin }: { canPreviewCommission: boolean; canManageCalculations: boolean; canSetFinalPrice: boolean; canManageStatements: boolean; isSuperAdmin: boolean }) {
  const [bookingId, setBookingId] = useState("");
  const [configurationVersion, setConfigurationVersion] = useState("");
  const [formulaVersion, setFormulaVersion] = useState("");
  const [finalPricePaise, setFinalPricePaise] = useState("");
  const [calculationId, setCalculationId] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [accountId, setAccountId] = useState("");
  const [periodStart, setPeriodStart] = useState("");
  const [periodEnd, setPeriodEnd] = useState("");
  const [statementId, setStatementId] = useState("");
  const [preview, setPreview] = useState<CommissionPreview | null>(null);
  const [calculation, setCalculation] = useState<CommissionCalculation | null>(null);
  const [statement, setStatement] = useState<CommissionStatement | null>(null);
  const [statementEntries, setStatementEntries] = useState<Array<Record<string, unknown>>>([]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const run = async (key: string, action: () => Promise<unknown>, success: string) => {
    setBusy(key); setError(""); setNotice("");
    try { await action(); setNotice(success); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "The request could not be completed."); }
    finally { setBusy(""); }
  };

  const loadStatement = () => run("statement-list", async () => {
    if (!accountId || !periodStart || !periodEnd) throw new Error("Account ID and statement period are required.");
    const result = await getCommissionStatement(accountId, periodStart, periodEnd);
    setStatementEntries(result.entries);
    setStatement({ id: "", associate_account_id: result.accountId, period_start: result.period.from, period_end: result.period.to, status: "DERIVED", totals: result.totals, entries: result.entries });
  }, "Commission statement period loaded.");

  const loadStatementById = () => run("statement-detail", async () => {
    if (!statementId.trim()) throw new Error("Statement ID is required.");
    setStatement(await getCommissionStatementById(statementId.trim()));
  }, "Commission statement details loaded.");

  return <section className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">
    <article className="rounded-xl border border-blue-100 bg-white p-4 shadow-sm">
      <h2 className="font-bold text-slate-900">Commission Preview &amp; Calculation</h2>
      <p className="mt-1 text-xs leading-5 text-slate-500">Real API operations require approved, verified booking data and an active policy.</p>
      {error && <p role="alert" className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">{error}</p>}
      {notice && <p role="status" className="mt-3 rounded-lg border border-green-200 bg-green-50 p-3 text-xs text-green-900">{notice}</p>}
      {canSetFinalPrice && <div className="mt-4 rounded-lg border border-slate-200 p-3">
        <h3 className="text-sm font-semibold">Set Final Agreed Selling Price</h3>
        <div className="mt-2 grid gap-2 sm:grid-cols-2"><input aria-label="Final price booking ID" value={bookingId} onChange={(event) => setBookingId(event.target.value)} placeholder="Booking UUID" className="h-10 rounded-lg border border-slate-300 px-3 text-sm" /><input aria-label="Final agreed price in paise" value={finalPricePaise} onChange={(event) => setFinalPricePaise(event.target.value)} placeholder="Integer paise" className="h-10 rounded-lg border border-slate-300 px-3 text-sm" /></div>
        <button type="button" disabled={busy !== "" || !bookingId || !/^\d+$/.test(finalPricePaise) || BigInt(finalPricePaise || "0") <= BigInt(0)} onClick={() => void run("final-price", async () => { await setBookingFinalPrice(bookingId, { finalAgreedPricePaise: finalPricePaise }); }, "Final agreed selling price updated.")} className="mt-3 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">Set Final Price</button>
      </div>}
      {canPreviewCommission && <div className="mt-3 rounded-lg border border-slate-200 p-3">
        <h3 className="text-sm font-semibold">Commission Preview</h3>
        <div className="mt-2 grid gap-2 sm:grid-cols-2"><input aria-label="Preview booking ID" value={bookingId} onChange={(event) => setBookingId(event.target.value)} placeholder="Booking UUID" className="h-10 rounded-lg border border-slate-300 px-3 text-sm" /><input aria-label="Preview configuration version" value={configurationVersion} onChange={(event) => setConfigurationVersion(event.target.value)} placeholder="Active configuration version" className="h-10 rounded-lg border border-slate-300 px-3 text-sm" /></div>
        <button type="button" disabled={busy !== "" || !bookingId || !configurationVersion} onClick={() => void run("preview", async () => { setPreview(await previewCommission({ bookingId, configurationVersion })); }, "Commission preview loaded without creating records.")} className="mt-3 rounded-lg border border-primary px-3 py-2 text-xs font-semibold text-primary disabled:opacity-50">Preview</button>
        {preview && <dl className="mt-3 rounded-lg bg-slate-50 p-3 text-xs"><div className="flex justify-between gap-3 py-1"><dt>Commission base</dt><dd className="font-semibold">{preview.commissionBasePaise} paise</dd></div><div className="flex justify-between gap-3 py-1"><dt>Final agreed price</dt><dd className="font-semibold">{preview.finalAgreedPricePaise} paise</dd></div><div className="flex justify-between gap-3 py-1"><dt>Entitlements</dt><dd className="font-semibold">{preview.entitlements.length}</dd></div></dl>}
      </div>}
      {canManageCalculations && <div className="mt-3 rounded-lg border border-slate-200 p-3">
        <h3 className="text-sm font-semibold">Generate / Decide Calculation</h3>
        <div className="mt-2 grid gap-2 sm:grid-cols-3"><input aria-label="Calculation booking ID" value={bookingId} onChange={(event) => setBookingId(event.target.value)} placeholder="Booking UUID" className="h-10 rounded-lg border border-slate-300 px-3 text-sm" /><input aria-label="Calculation configuration version" value={configurationVersion} onChange={(event) => setConfigurationVersion(event.target.value)} placeholder="Configuration version" className="h-10 rounded-lg border border-slate-300 px-3 text-sm" /><input aria-label="Formula version" value={formulaVersion} onChange={(event) => setFormulaVersion(event.target.value)} placeholder="Formula version" className="h-10 rounded-lg border border-slate-300 px-3 text-sm" /></div>
        <button type="button" disabled={busy !== "" || !bookingId || !configurationVersion || !formulaVersion} onClick={() => void run("calculate", async () => { setCalculation(await createCommissionCalculation({ bookingId, configurationVersion, formulaVersion })); }, "Commission calculation created.")} className="mt-3 rounded-lg bg-green-700 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">Generate Calculation</button>
        {calculation && <div className="mt-3 rounded-lg bg-slate-50 p-3 text-xs"><p>Calculation ID: <strong>{calculation.id}</strong></p><div className="mt-2 grid gap-2 sm:grid-cols-2"><input aria-label="Commission calculation ID" value={calculationId} onChange={(event) => setCalculationId(event.target.value)} placeholder="Calculation ID" className="h-9 rounded-lg border border-slate-300 px-2" /><input aria-label="Rejection reason" value={rejectionReason} onChange={(event) => setRejectionReason(event.target.value)} placeholder="Rejection reason" className="h-9 rounded-lg border border-slate-300 px-2" /></div><div className="mt-2 flex gap-2"><button type="button" disabled={busy !== "" || !calculationId} onClick={() => void run("verify-calculation", () => setCommissionCalculationStatus(calculationId, { status: "VERIFIED" }), "Commission calculation verified.")} className="rounded border border-green-300 px-2 py-1.5 font-semibold text-green-800">Verify</button><button type="button" disabled={busy !== "" || !calculationId || !rejectionReason.trim()} onClick={() => void run("reject-calculation", () => setCommissionCalculationStatus(calculationId, { status: "REJECTED", rejectionReason: rejectionReason.trim() }), "Commission calculation rejected.")} className="rounded border border-rose-300 px-2 py-1.5 font-semibold text-rose-800">Reject</button></div></div>}
      </div>}
    </article>

    <article className="rounded-xl border border-blue-100 bg-white p-4 shadow-sm">
      <h2 className="font-bold text-slate-900">Commission Statements</h2>
      <p className="mt-1 text-xs leading-5 text-slate-500">Statements are derived from entitlement records and follow GENERATED → VERIFIED/REJECTED → LOCKED approval rules.</p>
      {canManageStatements && <div className="mt-4 rounded-lg border border-slate-200 p-3"><h3 className="text-sm font-semibold">Generate Statement</h3><div className="mt-2 grid gap-2 sm:grid-cols-3"><input aria-label="Statement associate account ID" value={accountId} onChange={(event) => setAccountId(event.target.value)} placeholder="Associate account UUID" className="h-10 rounded-lg border border-slate-300 px-3 text-sm" /><input aria-label="Statement period start" type="date" value={periodStart} onChange={(event) => setPeriodStart(event.target.value)} className="h-10 rounded-lg border border-slate-300 px-3 text-sm" /><input aria-label="Statement period end" type="date" value={periodEnd} onChange={(event) => setPeriodEnd(event.target.value)} className="h-10 rounded-lg border border-slate-300 px-3 text-sm" /></div><button type="button" disabled={busy !== "" || !accountId || !periodStart || !periodEnd} onClick={() => void run("generate-statement", async () => { setStatement(await createCommissionStatement({ associateAccountId: accountId, periodStart, periodEnd })); }, "Commission statement generated.")} className="mt-3 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">Generate</button></div>}
      {canManageStatements && <div className="mt-3 rounded-lg border border-slate-200 p-3"><h3 className="text-sm font-semibold">Statement Actions &amp; Details</h3><div className="mt-2 grid gap-2 sm:grid-cols-2"><input aria-label="Derived statement account ID" value={accountId} onChange={(event) => setAccountId(event.target.value)} placeholder="Associate account UUID" className="h-10 rounded-lg border border-slate-300 px-3 text-sm" /><input aria-label="Statement detail ID" value={statementId} onChange={(event) => setStatementId(event.target.value)} placeholder="Statement UUID" className="h-10 rounded-lg border border-slate-300 px-3 text-sm" /></div><div className="mt-2 flex flex-wrap gap-2"><button type="button" disabled={busy !== "" || !accountId || !periodStart || !periodEnd} onClick={loadStatement} className="rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-primary disabled:opacity-50">Load Derived Statement</button><button type="button" disabled={busy !== "" || !statementId} onClick={loadStatementById} className="rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-primary disabled:opacity-50">Load by ID</button></div>
        <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_1fr_auto_auto]"><input aria-label="Statement action ID" value={statementId} onChange={(event) => setStatementId(event.target.value)} placeholder="Statement UUID" className="h-9 rounded-lg border border-slate-300 px-2 text-xs" /><input aria-label="Statement rejection reason" value={rejectionReason} onChange={(event) => setRejectionReason(event.target.value)} placeholder="Rejection reason" className="h-9 rounded-lg border border-slate-300 px-2 text-xs" /><button type="button" disabled={busy !== "" || !statementId} onClick={() => void run("verify-statement", () => setCommissionStatementStatus(statementId, { status: "VERIFIED" }), "Statement verified.")} className="rounded border border-green-300 px-2 py-1.5 text-xs font-semibold text-green-800">Verify</button><button type="button" disabled={busy !== "" || !statementId || !rejectionReason.trim()} onClick={() => void run("reject-statement", () => setCommissionStatementStatus(statementId, { status: "REJECTED", rejectionReason: rejectionReason.trim() }), "Statement rejected.")} className="rounded border border-rose-300 px-2 py-1.5 text-xs font-semibold text-rose-800">Reject</button></div>
        {isSuperAdmin && <button type="button" disabled={busy !== "" || !statementId} onClick={() => void run("approve-statement", () => setCommissionStatementStatus(statementId, { status: "APPROVED" }), "Statement approved and locked.")} className="mt-2 rounded border border-green-500 bg-green-50 px-3 py-2 text-xs font-bold text-green-800 disabled:opacity-50">Approve (Super Admin)</button>}
      </div>}
      {statement && <div className="mt-3 rounded-lg bg-slate-50 p-3 text-xs"><p><strong>Status:</strong> {statement.status}</p>{statement.totals && <p className="mt-1"><strong>Total:</strong> {statement.totals.amountPaise} paise · {statement.totals.entryCount} entries</p>}<p className="mt-1"><strong>Period:</strong> {statement.period_start} – {statement.period_end}</p>{(statementEntries.length > 0 || statement.entries?.length) && <p className="mt-1">Entries loaded: {(statementEntries.length || statement.entries?.length || 0)}</p>}</div>}
    </article>
  </section>;
}

function RecordsPage({ canPreviewCommission = false, canManageCalculations = false, canSetFinalPrice = false, canManageStatements = false, isSuperAdmin = false }: { canPreviewCommission?: boolean; canManageCalculations?: boolean; canSetFinalPrice?: boolean; canManageStatements?: boolean; isSuperAdmin?: boolean }) {
  const [search, setSearch] = useState(""); const [status, setStatus] = useState<StatusFilter>("All"); const [project, setProject] = useState("All"); const [from, setFrom] = useState(""); const [to, setTo] = useState(""); const [page, setPage] = useState(1); const [pageSize, setPageSize] = useState(10); const [selected, setSelected] = useState<DemoCommissionRecord | null>(demoCommissionRecords[0]);
  const [tab, setTab] = useState("All Records");
  const filtered = useMemo(() => demoCommissionRecords.filter((record) => { const person = associate(record.associateId); const tabOk = tab === "All Records" || (tab === "Eligible" ? record.status !== "REJECTED" : tab === "Pending Approval" ? record.status === "PENDING" : tab === "Rejected / Held" ? record.status === "REJECTED" : tab.toUpperCase() === record.status); return tabOk && (status === "All" || recordStatus(record.status) === status) && (project === "All" || record.project === project) && filteredDate(record.date, from, to) && matchesSearch(search, [record.id, record.bookingId, record.customerName, person.name, person.sgId, record.project]); }), [tab, status, project, from, to, search]);
  const current = filtered.slice((page - 1) * pageSize, page * pageSize);
  return <><div className="flex flex-wrap items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-950"><CommissionDataSourceBadge source="demo" /><span>Commission calculation records are illustrative; the backend currently has no endpoint to list them.</span></div><SummaryCards items={recordCards()} /><div className="grid min-w-0 grid-cols-1 gap-4 2xl:grid-cols-[minmax(0,1.8fr)_minmax(280px,.8fr)]"><section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><div role="tablist" aria-label="Commission record status" className="mb-3 flex overflow-x-auto border-b border-blue-200">{["All Records", "Eligible", "Pending Approval", "Approved", "Paid", "Rejected / Held"].map((item) => <button key={item} type="button" role="tab" aria-selected={tab === item} onClick={() => { setTab(item); setPage(1); }} className={`shrink-0 border-b-2 px-3 py-2.5 text-xs font-semibold ${tab === item ? "border-primary text-primary" : "border-transparent text-slate-600"}`}>{item}</button>)}</div><FilterRow search={search} setSearch={(value) => { setSearch(value); setPage(1); }} status={status} setStatus={(value) => { setStatus(value); setPage(1); }} project={project} setProject={(value) => { setProject(value); setPage(1); }} from={from} setFrom={(value) => { setFrom(value); setPage(1); }} to={to} setTo={(value) => { setTo(value); setPage(1); }} onReset={() => { setSearch(""); setStatus("All"); setProject("All"); setFrom(""); setTo(""); setTab("All Records"); setPage(1); }} /><div className="mt-4"><DataTable columns={["#", "Sale ID", "Booking ID", "Customer", "Project / Plot", "Associate", "Sale Value", "Commission", "Status", "Action"]}>{current.map((record, index) => { const person = associate(record.associateId); return <tr key={record.id} onClick={() => setSelected(record)} className={`cursor-pointer hover:bg-blue-50/70 ${selected?.id === record.id ? "bg-blue-50/50" : ""}`}><td className="px-3 py-3">{(page - 1) * pageSize + index + 1}</td><td className="px-3 py-3 font-semibold">{record.id}</td><td className="px-3 py-3">{record.bookingId}</td><td className="px-3 py-3">{record.customerName}</td><td className="px-3 py-3">{record.project} / {record.plot}</td><td className="px-3 py-3"><strong>{person.name}</strong><span className="block text-[11px] text-slate-500">{person.sgId}</span></td><td className="px-3 py-3">{money(record.saleValue)}</td><td className="px-3 py-3 font-semibold">{money(record.commission)}</td><td className="px-3 py-3"><StatusPill status={record.status} /></td><td className="px-3 py-3"><button type="button" onClick={(event) => { event.stopPropagation(); setSelected(record); }} className="rounded-lg border border-blue-200 px-3 py-1.5 font-semibold text-primary">View</button></td></tr>; })}{current.length === 0 && <tr><td colSpan={10} className="px-4 py-10 text-center text-slate-500">No commission records match these filters.</td></tr>}</DataTable></div><div className="mt-3"><PageNumbers total={filtered.length} page={page} setPage={setPage} pageSize={pageSize} setPageSize={setPageSize} /></div></section><RecordDetails record={selected} /></div><CommissionOperationsPanel canPreviewCommission={canPreviewCommission} canManageCalculations={canManageCalculations} canSetFinalPrice={canSetFinalPrice} canManageStatements={canManageStatements} isSuperAdmin={isSuperAdmin} /></>;
}

type PayoutStatusTab = { id: string; label: string; count?: number };

function PayoutStatusTabs({ tabs, selected, onSelect }: { tabs: PayoutStatusTab[]; selected: string; onSelect: (id: string) => void }) {
  return <div role="tablist" className="flex min-w-0 overflow-x-auto border-b border-blue-200">
    {tabs.map((tab) => <button key={tab.id} type="button" role="tab" aria-selected={selected === tab.id} onClick={() => onSelect(tab.id)} className={`shrink-0 border-b-2 px-3 py-3 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${selected === tab.id ? "border-primary text-primary" : "border-transparent text-slate-600 hover:text-slate-900"}`}>
      {tab.label}{tab.count !== undefined && <span className="ml-1.5 text-[11px] text-slate-500">({number.format(tab.count)})</span>}
    </button>)}
  </div>;
}

function EmptyPayoutDetails({ title, message }: { title: string; message: string }) {
  return <aside className="min-w-0 rounded-xl border border-blue-100 bg-white p-4 shadow-sm">
    <h2 className="text-base font-bold text-slate-900">{title}</h2>
    <p className="mt-2 text-sm leading-5 text-slate-600">{message}</p>
    <section className="mt-5 rounded-lg border border-slate-200 p-3">
      <h3 className="text-sm font-bold text-slate-900">Commission breakdown</h3>
      <p className="mt-2 text-xs leading-5 text-slate-500">Not available: payout-request and commission-item details are not returned by the existing API.</p>
    </section>
    <section className="mt-3 rounded-lg border border-slate-200 p-3">
      <h3 className="text-sm font-bold text-slate-900">Approval workflow</h3>
      <p className="mt-2 text-xs leading-5 text-slate-500">Workflow events cannot be shown until a request-list endpoint is available.</p>
    </section>
  </aside>;
}

function PayoutRequestsPage() {
  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");
  const [period, setPeriod] = useState("all");
  const tabs: PayoutStatusTab[] = [
    { id: "all", label: "All Requests" },
    { id: "verification", label: "Pending Verification" },
    { id: "approval", label: "Pending Approval" },
    { id: "approved", label: "Approved" },
    { id: "disbursed", label: "Disbursed" },
    { id: "rejected", label: "Rejected / Held" },
  ];
  const unavailable = "—";
  return <>
    <SummaryCards items={[
      { label: "Total Requests", value: unavailable, detail: "No request-list API", icon: "team", tone: "blue" },
      { label: "Eligible Amount", value: unavailable, detail: "Not available", icon: "checkCircle", tone: "green" },
      { label: "Pending Approval", value: unavailable, detail: "Not available", icon: "clock", tone: "amber" },
      { label: "Approved for Disbursement", value: unavailable, detail: "Not available", icon: "checkCircle", tone: "green" },
      { label: "Disbursed (Paid)", value: unavailable, detail: "Not available", icon: "payments", tone: "purple" },
    ]} />
    <section className="min-w-0 rounded-xl border border-slate-200 bg-white px-3 shadow-sm sm:px-4">
      <PayoutStatusTabs tabs={tabs} selected={tab} onSelect={setTab} />
    </section>
    <section className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
      <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(210px,1.5fr)_minmax(130px,.8fr)_minmax(130px,.8fr)_minmax(140px,.9fr)_minmax(145px,.9fr)]">
        <input aria-label="Search payout requests" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search request ID, associate name or ID…" className="h-10 min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100" />
        <select disabled aria-label="Project filter" className="h-10 min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-500"><option>Project · unavailable</option></select>
        <select disabled aria-label="Associate role filter" className="h-10 min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-500"><option>Role · unavailable</option></select>
        <select aria-label="Status filter" value={tab} onChange={(event) => setTab(event.target.value)} className="h-10 min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm"><option value="all">All statuses</option>{tabs.slice(1).map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select>
        <select aria-label="Request period filter" value={period} onChange={(event) => setPeriod(event.target.value)} className="h-10 min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm"><option value="all">All periods</option><option value="month">This month</option><option value="quarter">This quarter</option></select>
      </div>
      <p className="mt-2 text-xs text-slate-500">Project and associate filters are unavailable because the backend does not expose payout-request records.</p>
    </section>
    <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
      <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><div><h2 className="text-base font-bold text-slate-900">Payout requests</h2><p className="mt-1 text-xs text-slate-500">Request records are not available from the current backend.</p></div><span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-900">API unavailable</span></div>
        <DataTable columns={["Request ID", "Associate", "Role", "Request Amount", "Eligible Amount", "Status", "Requested On", "Action"]}>
          <tr><td colSpan={8} className="px-4 py-12 text-center"><p className="font-semibold text-slate-800">Payout requests cannot be loaded</p><p className="mx-auto mt-2 max-w-xl text-xs leading-5 text-slate-500">There is no payout-request list endpoint. No request rows, financial totals, details, or actions are available on this screen.</p></td></tr>
        </DataTable>
      </section>
      <EmptyPayoutDetails title="Payout Request Details" message="Select a request when the backend provides a request list. No request has been selected." />
    </div>
  </>;
}

function RealBatchesTable({ batches, onSelect, selectedId, offset, section = "approval-queue", selectedDetail = null }: { batches: PayoutBatch[]; onSelect: (id: string) => void; selectedId: string | null; offset: number; section?: "approval-queue" | "disbursed"; selectedDetail?: PayoutBatchDetail | null }) {
  const isDisbursed = section === "disbursed";
  const transactions = selectedDetail?.items.flatMap((item) => item.payout_transactions ?? []) ?? [];
  const methods = [...new Set(transactions.map((transaction) => transaction.payment_method).filter((value): value is string => Boolean(value)))];
  const references = transactions.map((transaction) => transaction.external_reference || transaction.id);
  const paidOn = transactions.map((transaction) => transaction.payment_date).filter((value): value is string => Boolean(value)).sort().at(-1) ?? null;
  const columns = isDisbursed
    ? ["#", "Payout reference", "Associate", "Amount", "Payment method", "Transaction / reference", "Payment date", "Status", "View"]
    : ["#", "Batch ID", "Associate / request", "Batch total", "Status", "Created", "Verified", "Pending since", "View"];
  return <DataTable columns={columns}>{batches.map((batch, index) => {
    const rowClass = selectedId === batch.id ? "cursor-pointer bg-blue-50/60 hover:bg-blue-50" : "cursor-pointer hover:bg-blue-50/60";
    const batchMethods = selectedDetail?.batch.id === batch.id ? methods : [];
    const batchReferences = selectedDetail?.batch.id === batch.id ? references : [];
    const batchPaidOn = selectedDetail?.batch.id === batch.id ? paidOn : null;
    return <tr key={batch.id} onClick={() => onSelect(batch.id)} className={rowClass}>
      <td className="px-3 py-3">{offset + index + 1}</td>
      <td className="max-w-[155px] break-all px-3 py-3 font-semibold">{batch.id}</td>
      {isDisbursed ? <>
        <td className="px-3 py-3 text-xs text-slate-500">Not provided by API</td>
        <td className="whitespace-nowrap px-3 py-3 font-bold">{paiseToRupees(batch.total_amount_paise)}</td>
        <td className="max-w-[130px] break-words px-3 py-3">{batchMethods.length ? batchMethods.join(", ") : selectedDetail?.batch.id === batch.id ? "—" : "Select batch"}</td>
        <td className="max-w-[150px] break-all px-3 py-3 text-xs">{batchReferences.length ? `${batchReferences.slice(0, 2).join(", ")}${batchReferences.length > 2 ? ` +${batchReferences.length - 2}` : ""}` : selectedDetail?.batch.id === batch.id ? "—" : "Select batch"}</td>
        <td className="whitespace-nowrap px-3 py-3">{batchPaidOn ? dateLabel(batchPaidOn) : selectedDetail?.batch.id === batch.id ? "—" : "Select batch"}</td>
      </> : <>
        <td className="px-3 py-3 text-xs text-slate-500">Not included in batch response</td>
        <td className="whitespace-nowrap px-3 py-3 font-bold">{paiseToRupees(batch.total_amount_paise)}</td>
        <td className="px-3 py-3"><StatusPill status={batch.status} /></td>
        <td className="whitespace-nowrap px-3 py-3">{dateLabel(batch.created_at)}</td>
        <td className="whitespace-nowrap px-3 py-3">{dateLabel(batch.verified_at)}</td>
        <td className="whitespace-nowrap px-3 py-3">{batch.status === "VERIFIED" ? ageLabel(batch.verified_at ?? batch.created_at) : "—"}</td>
      </>}
      {isDisbursed && <td className="px-3 py-3"><StatusPill status={batch.status} /></td>}
      <td className="px-3 py-3"><button type="button" onClick={(event) => { event.stopPropagation(); onSelect(batch.id); }} className="rounded-lg border border-blue-200 px-3 py-1.5 font-semibold text-primary">View</button></td>
    </tr>;
  })}{!batches.length && <tr><td colSpan={columns.length} className="px-4 py-12 text-center text-sm text-slate-500">No payout batches match these filters.</td></tr>}</DataTable>;
}

function RealBatchDetails({ detail, onStatusChange, onPay, canManage, allowPayment = false }: { detail: PayoutBatchDetail | null; onStatusChange: (id: string, status: PayoutBatchStatusUpdate["status"], rejectionReason?: string) => Promise<void>; onPay: (batchId: string, itemId: string, input: PayoutItemPaymentInput) => Promise<void>; canManage: boolean; allowPayment?: boolean }) {
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [payItemId, setPayItemId] = useState(detail?.items.find((item) => item.approved_amount_paise > item.settled_amount_paise)?.id ?? "");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().slice(0, 10));
  const [paymentMethod, setPaymentMethod] = useState("BANK_TRANSFER");
  const [externalReference, setExternalReference] = useState("");
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [paymentNotice, setPaymentNotice] = useState("");

  if (!detail) return <aside className="rounded-xl border border-blue-100 bg-white p-4"><h2 className="font-bold">Payout Batch Details</h2><p className="mt-2 text-sm text-slate-500">Select a batch to inspect details.</p></aside>;
  const { batch, items, reconciliation } = detail;
  const payableItems = items.filter((item) => item.approved_amount_paise > item.settled_amount_paise);
  const selectedPayItem = payableItems.find((item) => item.id === payItemId) ?? payableItems[0] ?? null;

  const handlePayment = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canManage || !allowPayment || !selectedPayItem) return;
    const amount = Number(paymentAmount);
    const amountPaise = Math.round(amount * 100);
    const remainingPaise = selectedPayItem.approved_amount_paise - selectedPayItem.settled_amount_paise;
    if (!Number.isFinite(amount) || amountPaise <= 0 || amountPaise > remainingPaise) {
      setPaymentError("Enter a positive amount no greater than the remaining approved balance.");
      return;
    }
    setPaymentLoading(true);
    setPaymentError("");
    setPaymentNotice("");
    try {
      await onPay(batch.id, selectedPayItem.id, {
        amountPaise: String(amountPaise),
        paymentDate,
        paymentMethod,
        ...(externalReference.trim() ? { externalReference: externalReference.trim() } : {}),
      });
      setPaymentNotice("Payout payment recorded.");
      setPaymentAmount("");
      setExternalReference("");
    } catch (reason) {
      setPaymentError(reason instanceof Error ? reason.message : "Unable to record payout payment.");
    } finally {
      setPaymentLoading(false);
    }
  };

  const handleStatusChange = async (status: PayoutBatchStatusUpdate["status"]) => {
    if (!canManage || allowPayment) return;
    setStatusLoading(true);
    setStatusError(null);
    try {
      await onStatusChange(batch.id, status, status === "REJECTED" ? rejectionReason : undefined);
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : "Failed to update batch status.");
    } finally {
      setStatusLoading(false);
    }
  };

  const canManageActions = canManage && !allowPayment ? (
    <div className="mt-4">
      <h3 className="text-sm font-bold text-slate-900">Update Status</h3>
      {statusError && <p className="mb-2 rounded-lg bg-rose-50 p-3 text-xs text-rose-800">{statusError}</p>}
      <div className="flex flex-wrap gap-2">
        {batch.status === "GENERATED" && <><button onClick={() => handleStatusChange("VERIFIED")} disabled={statusLoading} type="button" className={statusLoading ? "rounded-lg px-3 py-2 text-xs font-bold opacity-50 cursor-not-allowed" : "rounded-lg px-3 py-2 text-xs font-bold bg-blue-600 text-white"}>Verify batch</button><button onClick={() => handleStatusChange("REJECTED")} disabled={statusLoading} type="button" className={statusLoading ? "rounded-lg border border-rose-300 px-3 py-2 text-xs font-bold opacity-50 cursor-not-allowed text-rose-700" : "rounded-lg border border-rose-300 px-3 py-2 text-xs font-bold text-rose-700"}>Reject batch</button></>}
        {batch.status === "VERIFIED" && <button onClick={() => handleStatusChange("APPROVED")} disabled={statusLoading} type="button" className={statusLoading ? "rounded-lg px-3 py-2 text-xs font-bold opacity-50 cursor-not-allowed" : "rounded-lg px-3 py-2 text-xs font-bold bg-green-600 text-white"}>Approve batch</button>}
        {batch.status === "APPROVED" && <button onClick={() => handleStatusChange("PAYABLE")} disabled={statusLoading} type="button" className={statusLoading ? "rounded-lg px-3 py-2 text-xs font-bold opacity-50 cursor-not-allowed" : "rounded-lg px-3 py-2 text-xs font-bold bg-purple-600 text-white"}>Mark payable</button>}
      </div>
      {batch.status === "GENERATED" && <div className="mt-2"><label className="block text-xs text-slate-600 mb-1">Rejection reason (optional)</label><textarea value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)} className="h-16 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs" placeholder="Reason for rejection…" /></div>}
      {batch.status === "VERIFIED" && <p className="mt-2 text-xs leading-5 text-slate-500">The existing status API only supports approval from Verified. Reject / Hold is unavailable at this stage. Mark payable is a separate step after approval.</p>}
    </div>
  ) : null;

  const workflow = [
    ["Generated", true, batch.created_at],
    ["Verified", Boolean(batch.verified_at), batch.verified_at],
    ["Approved", Boolean(batch.approved_at), batch.approved_at],
    ["Payable", ["PAYABLE", "PAID"].includes(batch.status), null],
    ["Paid", batch.status === "PAID", items.flatMap((item) => item.payout_transactions ?? []).at(-1)?.payment_date ?? null],
  ] as const;

  return <aside className="rounded-xl border border-blue-100 bg-white p-4 shadow-sm"><div className="flex items-start justify-between gap-2"><div><h2 className="font-bold text-slate-900">Payout Batch Details</h2><p className="mt-1 text-xs text-slate-500">Batch {batch.id}</p><div className="mt-2"><CommissionDataSourceBadge source="live" /></div></div><StatusPill status={batch.status} /></div><dl className="mt-3 divide-y divide-slate-100 text-xs sm:text-sm">{[["Batch ID", batch.id], ["Status", batch.status], ["Total Amount", paiseToRupees(batch.total_amount_paise)], ["Created At", dateLabel(batch.created_at)], ["Verified At", dateLabel(batch.verified_at)], ["Approved At", dateLabel(batch.approved_at)], ["Created By", batch.created_by_user_id], ["Verified By", batch.verified_by_user_id ?? "—"], ["Approved By", batch.approved_by_user_id ?? "—"], [batch.rejection_reason ? "Rejection Reason" : null, batch.rejection_reason ?? null]].filter((item) => item !== null).map(([label, value]) => <div key={label} className="flex justify-between gap-3 py-2"><dt className="text-slate-600">{label}</dt><dd className="text-right font-semibold text-slate-900">{value}</dd></div>)}</dl><section className="mt-4 rounded-lg border border-slate-200 p-3"><h3 className="text-sm font-bold text-slate-900">Payout workflow</h3><div className="mt-3 flex flex-wrap items-center gap-2">{workflow.map(([label, done, date], index) => <span key={label} className="contents"><span className={`rounded-lg px-2.5 py-2 text-center text-[10px] font-bold ${done ? "bg-green-100 text-green-800" : "bg-slate-100 text-slate-600"}`}><span className="block">{label}</span><span className="block font-medium">{date ? dateLabel(date) : done ? "Complete" : "Pending"}</span></span>{index < workflow.length - 1 && <span aria-hidden="true" className="text-slate-400">→</span>}</span>)}</div></section>

  <section className="mt-4 min-w-0 rounded-lg border border-slate-200 p-3"><h3 className="text-sm font-bold text-slate-900">Payout items ({items.length})</h3><p className="mt-1 text-[11px] leading-4 text-slate-500">The API returns entitlement IDs and payout amounts, not associate identities or commission calculation detail.</p><div className="mt-2 space-y-2">{items.map((item) => <article key={item.id} className="min-w-0 rounded-lg bg-slate-50 p-2.5"><p className="break-all text-xs font-semibold text-slate-800">{item.entitlement_id}</p><div className="mt-1 flex flex-wrap justify-between gap-x-3 gap-y-1 text-xs"><span>Approved <strong>{paiseToRupees(item.approved_amount_paise)}</strong></span><span>Settled <strong>{paiseToRupees(item.settled_amount_paise)}</strong></span></div>{(item.payout_transactions ?? []).map((transaction) => <div key={transaction.id} className="mt-2 border-t border-slate-200 pt-2 text-xs"><p className="break-all font-semibold text-slate-800">Transaction {transaction.id}</p><p className="mt-1 break-words text-slate-600">{paiseToRupees(transaction.amount_paise)} · {transaction.payment_method ?? "Method unavailable"} · {transaction.external_reference ?? "No external reference"}</p><p className="mt-1 text-slate-500">Paid {dateLabel(transaction.payment_date)}</p></div>)}</article>)}{!items.length && <p className="py-4 text-center text-xs text-slate-500">No payout items are attached to this batch.</p>}</div><div className="mt-3 border-t border-slate-200 pt-2 text-xs text-slate-500">Reconciliation: approved {paiseToRupees(reconciliation.approvedAmountPaise)} · settled {paiseToRupees(reconciliation.settledAmountPaise)} · outstanding {paiseToRupees(reconciliation.outstandingAmountPaise)}</div></section>

  {canManage && allowPayment && ["APPROVED", "PAYABLE"].includes(batch.status) && payableItems.length > 0 && <form onSubmit={handlePayment} className="mt-4 space-y-3 rounded-xl border border-green-200 bg-green-50/60 p-4"><h3 className="font-bold text-slate-900">Record payout</h3><p className="text-xs text-slate-600">This submits a real payout transaction through the existing Super Admin-only API.</p>{paymentError && <p role="alert" className="rounded-lg bg-rose-100 p-2 text-xs text-rose-800">{paymentError}</p>}{paymentNotice && <p role="status" className="rounded-lg bg-green-100 p-2 text-xs text-green-900">{paymentNotice}</p>}<label className="block text-xs font-semibold text-slate-700">Payout item<select required value={selectedPayItem?.id ?? ""} onChange={(event) => { setPayItemId(event.target.value); setPaymentAmount(""); }} className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm">{payableItems.map((item) => <option key={item.id} value={item.id}>{item.entitlement_id} · remaining {paiseToRupees(item.approved_amount_paise - item.settled_amount_paise)}</option>)}</select></label><div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><label className="text-xs font-semibold text-slate-700">Amount (₹)<input required type="number" min="0.01" step="0.01" max={selectedPayItem ? (selectedPayItem.approved_amount_paise - selectedPayItem.settled_amount_paise) / 100 : undefined} value={paymentAmount} onChange={(event) => setPaymentAmount(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm" /></label><label className="text-xs font-semibold text-slate-700">Payment date<input required type="date" value={paymentDate} onChange={(event) => setPaymentDate(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm" /></label><label className="text-xs font-semibold text-slate-700">Payment method<select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm">{["BANK_TRANSFER", "NEFT", "IMPS", "RTGS", "UPI", "CHEQUE"].map((method) => <option key={method}>{method}</option>)}</select></label><label className="text-xs font-semibold text-slate-700">Transaction reference<input maxLength={160} value={externalReference} onChange={(event) => setExternalReference(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm" /></label></div><button type="submit" disabled={paymentLoading || !selectedPayItem} className="rounded-lg bg-green-700 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{paymentLoading ? "Recording…" : "Record payout payment"}</button></form>}

  {canManageActions}
</aside>;
}

function PayoutPage({ section, canManagePayouts }: { section: "payout-requests" | "approval-queue" | "disbursed"; canManagePayouts: boolean }) {
  if (section === "payout-requests") return <PayoutRequestsPage />;
  return <PayoutBatchPage section={section} canManagePayouts={canManagePayouts} />;
}

function PayoutBatchPage({ section, canManagePayouts }: { section: "approval-queue" | "disbursed"; canManagePayouts: boolean }) {
  const approvalQueue = section === "approval-queue";
  const disbursed = section === "disbursed";
  const supportsLiveBatches = canManagePayouts;
  const [batches, setBatches] = useState<PayoutBatch[]>([]);
  const [batchDetail, setBatchDetail] = useState<PayoutBatchDetail | null>(null);
  const [loading, setLoading] = useState(canManagePayouts);
  const [error, setError] = useState<string | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>(section === "approval-queue" ? "Pending" : "All");
  const [amountRange, setAmountRange] = useState("all");
  const [pendingSince, setPendingSince] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const loadBatches = useCallback(async () => {
    if (!supportsLiveBatches) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setBatches(await getPayoutBatches());
    } catch (reason) {
      setBatches([]);
      setError(reason instanceof Error ? reason.message : "Failed to load payout batches.");
    } finally {
      setLoading(false);
    }
  }, [supportsLiveBatches]);
  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => { if (active) void loadBatches(); });
    return () => { active = false; };
  }, [loadBatches]);

  const updateBatchStatus = async (id: string, status: PayoutBatchStatusUpdate["status"], rejectionReason?: string) => {
    setDetailLoading(true);
    try {
      const updated = await updatePayoutBatchStatus(id, { status, ...(rejectionReason ? { rejectionReason } : {}) });
      setBatches((items) => items.map((b) => b.id === id ? { ...b, ...updated } : b));
      setBatchDetail((detail) => detail?.batch.id === id ? { ...detail, batch: { ...detail.batch, ...updated } } : detail);
    } finally {
      setDetailLoading(false);
    }
  };

  const recordPayoutPayment = async (batchId: string, itemId: string, input: PayoutItemPaymentInput) => {
    await executePayoutItemPayment(itemId, input);
    try {
      const refreshed = await getPayoutBatch(batchId);
      setBatchDetail((current) => current?.batch.id === batchId ? refreshed : current);
      setBatches((items) => items.map((item) => item.id === refreshed.batch.id ? refreshed.batch : item));
    } catch (reason) {
      setDetailError(`Payout payment was recorded, but batch details could not be refreshed (${reason instanceof Error ? reason.message : "request failed"}).`);
    }
  };

  const currentMonth = new Date().toISOString().slice(0, 7);
  const tabs: PayoutStatusTab[] = approvalQueue
    ? [
      { id: "Pending", label: "Pending Approval", count: batches.filter((batch) => batch.status === "VERIFIED").length },
      { id: "Approved", label: "Approved (This Month)", count: batches.filter((batch) => ["APPROVED", "PAYABLE", "PAID"].includes(batch.status) && batch.approved_at?.startsWith(currentMonth)).length },
      { id: "Rejected", label: "Rejected / Held", count: batches.filter((batch) => batch.status === "REJECTED").length },
    ]
    : [
      { id: "All", label: "All Payouts", count: batches.filter((batch) => ["PAID", "APPROVED", "PAYABLE"].includes(batch.status)).length },
      { id: "Paid", label: "Disbursed", count: batches.filter((batch) => batch.status === "PAID").length },
      { id: "Payable", label: "Approved / Payable", count: batches.filter((batch) => ["APPROVED", "PAYABLE"].includes(batch.status)).length },
      { id: "Rejected", label: "Rejected / Held", count: batches.filter((batch) => batch.status === "REJECTED").length },
    ];
  const tabBatches = batches.filter((batch) => {
    if (approvalQueue) {
      if (status === "Pending") return batch.status === "VERIFIED";
      if (status === "Approved") return ["APPROVED", "PAYABLE", "PAID"].includes(batch.status) && batch.approved_at?.startsWith(currentMonth);
      if (status === "Rejected") return batch.status === "REJECTED";
      return false;
    }
    if (status === "Paid") return batch.status === "PAID";
    if (status === "Payable") return ["APPROVED", "PAYABLE"].includes(batch.status);
    if (status === "Rejected") return batch.status === "REJECTED";
    return ["PAID", "APPROVED", "PAYABLE"].includes(batch.status);
  });
  const filteredBatches = tabBatches.filter((batch) => {
    if (!matchesSearch(search, [batch.id, batch.status]) || !filteredDate(batch.created_at.slice(0, 10), from, to)) return false;
    if (approvalQueue && amountRange !== "all") {
      const amount = batch.total_amount_paise / 100;
      if (amountRange === "under-50000" && amount >= 50000) return false;
      if (amountRange === "50000-500000" && (amount < 50000 || amount > 500000)) return false;
      if (amountRange === "over-500000" && amount <= 500000) return false;
    }
    if (approvalQueue && pendingSince !== "all" && batch.status === "VERIFIED") {
      const age = ageInMilliseconds(batch.verified_at ?? batch.created_at);
      const threshold = pendingSince === "today" ? 86_400_000 : pendingSince === "3-days" ? 259_200_000 : 604_800_000;
      if (age > threshold) return false;
    }
    return true;
  });
  const pagedBatches = filteredBatches.slice((page - 1) * pageSize, page * pageSize);
  const pendingBatches = batches.filter((batch) => batch.status === "VERIFIED");
  const approvedBatches = batches.filter((batch) => ["APPROVED", "PAYABLE", "PAID"].includes(batch.status) && batch.approved_at?.startsWith(currentMonth));
  const paidBatches = batches.filter((batch) => batch.status === "PAID");
  const payableBatches = batches.filter((batch) => ["APPROVED", "PAYABLE"].includes(batch.status));
  const oldestPending = pendingBatches.map((batch) => batch.verified_at ?? batch.created_at).sort()[0];
  const approvalDurations = approvedBatches
    .map((batch) => batch.verified_at && batch.approved_at ? new Date(batch.approved_at).getTime() - new Date(batch.verified_at).getTime() : null)
    .filter((duration): duration is number => duration !== null && Number.isFinite(duration) && duration >= 0);
  const averageApproval = approvalDurations.length
    ? durationLabel(approvalDurations.reduce((sum, duration) => sum + duration, 0) / approvalDurations.length)
    : "—";
  const metrics: SummaryItem[] = approvalQueue
    ? [
      { label: "Verified Batches in Queue", value: number.format(pendingBatches.length), detail: "Latest 100 batches", icon: "team", tone: "blue" },
      { label: "Amount Awaiting Approval", value: paiseToRupees(pendingBatches.reduce((sum, batch) => sum + batch.total_amount_paise, 0)), detail: "Verified batches · latest 100", icon: "layers", tone: "green" },
      { label: "Oldest Pending Since", value: oldestPending ? ageLabel(oldestPending) : "—", detail: oldestPending ? dateLabel(oldestPending) : "No verified batches", icon: "clock", tone: "amber" },
      { label: "Associates Involved", value: "—", detail: "Not returned by batch API", icon: "team", tone: "purple" },
      { label: "Average Approval Time", value: averageApproval, detail: "Current month · latest 100", icon: "hourglass", tone: "blue" },
    ]
    : [
      { label: "Paid Batch Total", value: paiseToRupees(paidBatches.reduce((sum, batch) => sum + batch.total_amount_paise, 0)), detail: "Fully paid batches · latest 100", icon: "payments", tone: "green" },
      { label: "Paid Batches", value: number.format(paidBatches.length), detail: "Latest 100 batches", icon: "checkCircle", tone: "blue" },
      { label: "Approved / Payable", value: number.format(payableBatches.length), detail: "Awaiting settlement", icon: "clock", tone: "amber" },
      { label: "Payout Transactions", value: "—", detail: "Available in selected details", icon: "list", tone: "purple" },
      { label: "Associate Details", value: "—", detail: "Not returned by batch API", icon: "team", tone: "blue" },
    ];
  const selectedBatch = batchDetail?.batch ?? null;
  const sectionTitle = approvalQueue ? "Payout Approval Batches" : "Disbursed Payout Batches";
  const sourceState = loading
    ? { status: "loading" as const }
    : error
      ? { status: "error" as const, message: error }
      : { status: "ready" as const, source: "live" as const, records: batches };
  const selectBatch = async (id: string) => {
    setDetailLoading(true);
    setBatchDetail(null);
    setDetailError(null);
    try {
      setBatchDetail(await getPayoutBatch(id));
    } catch (reason) {
      setDetailError(reason instanceof Error ? reason.message : "Failed to load batch details.");
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <>
      <div className="mb-2 flex items-center justify-between gap-2"><h2 className="text-base font-bold text-slate-900">{sectionTitle}</h2>{batches.length > 0 && <CommissionDataSourceBadge source="live" />}</div>

      {!canManagePayouts && <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-5 text-amber-950">The payout batch API requires the existing <code>payouts.manage</code> permission, which is not granted to this role. No payout data or actions are available.</div>}
      {!loading && !error && canManagePayouts && batches.length === 0 && <div role="status" className="rounded-xl border border-slate-200 bg-white p-5 text-center text-sm text-slate-600">The payout batch API returned no records. No sample financial amounts or request rows are shown.</div>}
      {sourceState.status === "loading" && <div role="status" className="rounded-xl border border-slate-200 bg-white p-12 text-center text-slate-500">Loading payout data…</div>}
      {sourceState.status === "error" && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4"><div><h3 className="font-bold text-rose-900">Failed to load payout batches</h3><p className="mt-1 text-sm text-rose-800">{sourceState.message}</p></div><button type="button" onClick={() => void loadBatches()} className="rounded-lg border border-rose-300 bg-white px-3 py-2 text-sm font-semibold text-rose-800">Retry</button></div>}

      {sourceState.status === "ready" && sourceState.source === "live" && <>
          <SummaryCards items={canManagePayouts && batches.length > 0 ? metrics : metrics.map((item) => ({ ...item, value: "—", detail: canManagePayouts ? "No batch data returned" : "Not available to this role" }))} />
          {batches.length > 0 && <p className="text-xs leading-5 text-slate-500">The existing API returns at most 100 batches. Counts and totals on this page reflect only those returned batches, not company-wide figures.</p>}
            <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
              <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h3 className="text-base font-bold text-slate-900">Payout Batches</h3><button type="button" onClick={() => void loadBatches()} className="rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-primary">Refresh</button></div>
                <PayoutStatusTabs tabs={tabs} selected={status} onSelect={(value) => { setStatus(value as StatusFilter); setPage(1); setBatchDetail(null); }} />
                <div className="mt-3 grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(190px,1.3fr)_minmax(135px,.9fr)_minmax(150px,.9fr)_minmax(150px,.9fr)_minmax(220px,1.2fr)_auto]">
                  <input aria-label="Search payout batch" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder={approvalQueue ? "Search by batch ID…" : "Search payout or batch ID…"} className="h-10 min-w-0 rounded-lg border border-slate-200 px-3 text-sm" />
                  <select disabled aria-label="Project filter" className="h-10 min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-500"><option>Project · unavailable</option></select>
                  <select disabled aria-label="Associate role filter" className="h-10 min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-500"><option>Associate role · unavailable</option></select>
                  {approvalQueue ? <select aria-label="Batch amount filter" value={amountRange} onChange={(event) => { setAmountRange(event.target.value); setPage(1); }} className="h-10 min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm"><option value="all">All batch amounts</option><option value="under-50000">Under ₹50,000</option><option value="50000-500000">₹50,000–₹5,00,000</option><option value="over-500000">Over ₹5,00,000</option></select> : <select disabled aria-label="Payment method filter" className="h-10 min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-500"><option>Payment method · detail only</option></select>}
                  {approvalQueue ? <select aria-label="Pending since filter" value={pendingSince} onChange={(event) => { setPendingSince(event.target.value); setPage(1); }} className="h-10 min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm"><option value="all">Any pending age</option><option value="today">Within 1 day</option><option value="3-days">Within 3 days</option><option value="7-days">Within 7 days</option></select> : <div className="grid min-w-0 grid-cols-2 gap-1"><label className="flex h-10 min-w-0 items-center rounded-lg border border-slate-200 bg-white px-2 text-[11px] text-slate-500">From<input aria-label="Batch created from" type="date" value={from} onChange={(event) => { setFrom(event.target.value); setPage(1); }} className="ml-1 min-w-0 flex-1 text-xs text-slate-700" /></label><label className="flex h-10 min-w-0 items-center rounded-lg border border-slate-200 bg-white px-2 text-[11px] text-slate-500">To<input aria-label="Batch created to" type="date" value={to} onChange={(event) => { setTo(event.target.value); setPage(1); }} className="ml-1 min-w-0 flex-1 text-xs text-slate-700" /></label></div>}
                  <button type="button" onClick={() => { setSearch(""); setStatus(approvalQueue ? "Pending" : "All"); setAmountRange("all"); setPendingSince("all"); setFrom(""); setTo(""); setPage(1); }} className="h-10 rounded-lg border border-blue-200 px-3 text-xs font-semibold text-primary">Reset</button>
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-500">{approvalQueue ? "The payout API lists batches, not requests, and does not include associate or project details. Rejection is not supported for verified batches." : "Transaction filters and associate/project data are not included in the batch list. Open a payout for its available transaction details."}</p>
                <div className="mt-4"><RealBatchesTable batches={pagedBatches} onSelect={(id) => void selectBatch(id)} selectedId={selectedBatch?.id ?? null} offset={(page - 1) * pageSize} section={section} selectedDetail={batchDetail} /></div>
                <div className="mt-3"><PageNumbers total={filteredBatches.length} page={page} setPage={setPage} pageSize={pageSize} setPageSize={setPageSize} /></div>
              </section>
              <div className="min-w-0">
                {detailError && <div role="alert" className="mb-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"><p>{detailError}</p><button type="button" onClick={() => selectedBatch && void selectBatch(selectedBatch.id)} className="mt-2 rounded-lg border border-rose-300 bg-white px-3 py-2 text-xs font-semibold text-rose-800">Retry details</button></div>}
                {detailLoading ? <div role="status" className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Loading batch details…</div> : <RealBatchDetails key={batchDetail?.batch.id ?? "empty"} detail={batchDetail} onStatusChange={updateBatchStatus} onPay={recordPayoutPayment} canManage={canManagePayouts} allowPayment={disbursed} />}
              </div>
            </div>
        </>
      }

    </>
  );
}

export default function AdminCommissionPage({ section, canManagePolicy = false, canCreateTargets = false, canEvaluateTargets = false, canManagePayouts = false, canViewGlobalReports = false, canViewTransactions = false, canCreateTransactions = false, canPreviewCommission = false, canManageCalculations = false, canSetFinalPrice = false, canManageStatements = false, isSuperAdmin = false }: { section: AdminCommissionSection; canManagePolicy?: boolean; canCreateTargets?: boolean; canEvaluateTargets?: boolean; canManagePayouts?: boolean; canViewGlobalReports?: boolean; canViewTransactions?: boolean; canCreateTransactions?: boolean; canPreviewCommission?: boolean; canManageCalculations?: boolean; canSetFinalPrice?: boolean; canManageStatements?: boolean; isSuperAdmin?: boolean }) {
  const layout = section === "rules" ? <CommissionRulesPageAccess canManagePolicy={canManagePolicy} canCreateTargets={canCreateTargets} canEvaluateTargets={canEvaluateTargets} canViewTransactions={canViewTransactions} canCreateTransactions={canCreateTransactions} /> : section === "hierarchy-targets" ? <HierarchyTargetsPageAccess canCreateTargets={canCreateTargets} /> : section === "overview" ? <OverviewPage canManagePayouts={canManagePayouts} canViewGlobalReports={canViewGlobalReports} /> : section === "records" ? <RecordsPage canPreviewCommission={canPreviewCommission} canManageCalculations={canManageCalculations} canSetFinalPrice={canSetFinalPrice} canManageStatements={canManageStatements} isSuperAdmin={isSuperAdmin} /> : <PayoutPage section={section} canManagePayouts={canManagePayouts} />;
  const showSectionTabs = !["payout-requests", "approval-queue", "disbursed"].includes(section);
  return <div className="mx-auto w-full max-w-[1800px] space-y-4 overflow-x-hidden"><SectionHeader section={section} />{showSectionTabs && <div className="rounded-card border border-card-border bg-white px-3 shadow-sm sm:px-4"><Tabs current={section} /></div>}{layout}</div>;
}

function CommissionRulesPageAccess(props: { canManagePolicy: boolean; canCreateTargets: boolean; canEvaluateTargets: boolean; canViewTransactions: boolean; canCreateTransactions: boolean }) { return <CommissionRulesPage {...props} />; }
function HierarchyTargetsPageAccess({ canCreateTargets }: { canCreateTargets: boolean }) { return <HierarchyTargetsPage canCreateTargets={canCreateTargets} />; }
