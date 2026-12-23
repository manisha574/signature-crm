"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Icon } from "@/app/components/icons";
import type { IconName } from "@/app/lib/mock-data";
import {
  demoEmiPlans,
  demoLedgerEntries,
  demoPaymentRecords,
  demoRefundRequests,
  type EmiPlan,
  type LedgerEntry,
  type PaymentRecord,
  type PaymentStatus,
  type RefundRequest,
} from "@/app/lib/payments-demo-data";
import { PAYMENT_SCREENS, type PaymentSection } from "@/app/lib/payments-navigation";

const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const asOfDate = new Date("2026-12-23T12:00:00");

function money(amount: number) {
  return currency.format(amount);
}

function dateLabel(value: string | null | undefined, withTime = false) {
  if (!value) return "—";
  const parsed = new Date(value.length === 10 ? `${value}T00:00:00` : value);
  if (Number.isNaN(parsed.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", withTime
    ? { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }
    : { day: "2-digit", month: "short", year: "numeric" }).format(parsed);
}

function datePart(value: string) {
  return value.slice(0, 10);
}

function daysSince(value: string) {
  return Math.max(0, Math.floor((asOfDate.getTime() - new Date(value).getTime()) / 86_400_000));
}

function averageDurationLabel(rows: PaymentRecord[], getStart: (row: PaymentRecord) => string | null, getEnd: (row: PaymentRecord) => string | null) {
  const durations = rows.flatMap((row) => {
    const start = getStart(row);
    const end = getEnd(row);
    return start && end ? [new Date(end).getTime() - new Date(start).getTime()] : [];
  }).filter((duration) => Number.isFinite(duration) && duration >= 0);
  if (!durations.length) return "—";
  const averageHours = durations.reduce((sum, duration) => sum + duration, 0) / durations.length / 3_600_000;
  return averageHours < 24 ? `${Math.max(1, Math.round(averageHours))} hours` : `${(averageHours / 24).toFixed(1)} days`;
}

function statusText(status: string) {
  const labels: Record<string, string> = {
    PENDING_VERIFICATION: "Pending Verification",
    APPROVAL_QUEUE: "Approval Queue",
    APPROVED: "Approved",
    REJECTED: "Rejected",
    CORRECTION: "Correction",
  };
  return labels[status] ?? status.replaceAll("_", " ");
}

function StatusBadge({ status }: { status: string }) {
  const normalized = status.toUpperCase();
  const color = normalized.includes("APPROVED") || normalized === "PAID"
    ? "bg-green-100 text-green-800"
    : normalized.includes("REJECT")
      ? "bg-rose-100 text-rose-800"
      : normalized.includes("CORRECTION")
        ? "bg-orange-100 text-orange-800"
        : normalized.includes("PENDING") || normalized.includes("QUEUE")
          ? "bg-amber-100 text-amber-900"
          : "bg-slate-100 text-slate-700";
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ${color}`}>{statusText(status)}</span>;
}

type SummaryItem = { label: string; value: string; detail: string; icon: IconName; tone: "blue" | "green" | "amber" | "red" | "purple" };
const toneClasses: Record<SummaryItem["tone"], string> = {
  blue: "border-blue-100 bg-blue-50 text-blue-700",
  green: "border-green-100 bg-green-50 text-green-700",
  amber: "border-amber-100 bg-amber-50 text-amber-700",
  red: "border-rose-100 bg-rose-50 text-rose-700",
  purple: "border-violet-100 bg-violet-50 text-violet-700",
};

function SummaryCards({ items }: { items: SummaryItem[] }) {
  const grid = items.length >= 5 ? "xl:grid-cols-5" : "xl:grid-cols-4";
  return <div className={`grid min-w-0 grid-cols-1 gap-3 min-[480px]:grid-cols-2 ${grid}`}>
    {items.map((item) => <article key={item.label} className={`flex min-h-[88px] min-w-0 items-center gap-3 rounded-xl border p-3 shadow-sm sm:gap-3.5 sm:p-4 ${toneClasses[item.tone].split(" ").slice(0, 2).join(" ")}`}>
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white sm:h-11 sm:w-11 ${toneClasses[item.tone].split(" ").at(-1)}`}><Icon name={item.icon} className="h-6 w-6" /></span>
      <div className="min-w-0 flex-1"><p className="text-xs font-medium leading-4 text-slate-700">{item.label}</p><p title={item.value} className="mt-1 truncate text-base font-extrabold leading-6 text-slate-950 sm:text-lg">{item.value}</p><p className="mt-0.5 text-[11px] leading-4 text-slate-500">{item.detail}</p></div>
    </article>)}
  </div>;
}

function Avatar({ name }: { name: string }) {
  return <span aria-hidden="true" className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-800">{name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("")}</span>;
}

function PreviewAction({ children, onClick, tone = "blue" }: { children: ReactNode; onClick: () => void; tone?: "blue" | "green" | "red" }) {
  const styles = tone === "green"
    ? "border-green-200 text-green-800 hover:bg-green-50"
    : tone === "red"
      ? "border-rose-200 text-rose-800 hover:bg-rose-50"
      : "border-blue-200 text-blue-800 hover:bg-blue-50";
  return <button type="button" onClick={onClick} className={`inline-flex min-h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border bg-white px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${styles}`}>{children}</button>;
}

type TableColumn<T> = { label: string; render: (row: T, index: number) => ReactNode; className?: string };

function DataTable<T extends { id: string }>({
  rows,
  columns,
  selectedId,
  onSelect,
  emptyMessage,
}: {
  rows: T[];
  columns: TableColumn<T>[];
  selectedId?: string | null;
  onSelect?: (row: T) => void;
  emptyMessage: string;
}) {
  return <div className="min-w-0 overflow-x-auto rounded-lg border border-slate-200">
    <table className="w-full min-w-[980px] border-collapse text-left text-xs text-slate-800 sm:text-sm">
      <thead><tr className="bg-blue-50 text-[11px] font-bold text-slate-900 sm:text-xs">{columns.map((column) => <th key={column.label} scope="col" className={`whitespace-nowrap px-3 py-3 ${column.className ?? ""}`}>{column.label}</th>)}</tr></thead>
      <tbody className="divide-y divide-slate-100">
        {rows.map((row, index) => <tr key={row.id} aria-selected={selectedId === row.id} tabIndex={onSelect ? 0 : undefined} onClick={onSelect ? () => onSelect(row) : undefined} onKeyDown={onSelect ? (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onSelect(row);
          }
        } : undefined} className={`transition-colors ${onSelect ? "cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-500" : ""} ${selectedId === row.id ? "bg-blue-50/70" : "hover:bg-blue-50/40"}`}>
          {columns.map((column) => <td key={column.label} className={`max-w-[220px] px-3 py-3 align-middle ${column.className ?? ""}`}>{column.render(row, index)}</td>)}
        </tr>)}
        {!rows.length && <tr><td colSpan={columns.length} className="px-4 py-12 text-center"><p className="font-semibold text-slate-800">No matching demo records</p><p className="mt-1 text-xs text-slate-500">{emptyMessage}</p></td></tr>}
      </tbody>
    </table>
  </div>;
}

function Pagination({ total, page, setPage, pageSize, setPageSize }: { total: number; page: number; setPage: (value: number) => void; pageSize: number; setPageSize: (value: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, pages);
  const start = total === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  return <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
    <span>Showing {start}–{Math.min(currentPage * pageSize, total)} of {total} demo records</span>
    <div className="flex items-center gap-2">
      <label className="flex items-center gap-1">Rows<select value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }} className="rounded border border-slate-200 bg-white px-2 py-1.5"><option value={5}>5</option><option value={10}>10</option><option value={20}>20</option></select></label>
      <button type="button" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)} className="rounded border border-slate-200 px-3 py-1.5 disabled:opacity-40">Previous</button>
      <span>Page {currentPage} of {pages}</span>
      <button type="button" disabled={currentPage >= pages} onClick={() => setPage(currentPage + 1)} className="rounded border border-slate-200 px-3 py-1.5 disabled:opacity-40">Next</button>
    </div>
  </div>;
}

function Tabs({ items, selected, onSelect, label }: { items: { id: string; label: string }[]; selected: string; onSelect: (id: string) => void; label: string }) {
  return <div role="tablist" aria-label={label} className="flex min-w-0 overflow-x-auto border-b border-blue-200">
    {items.map((item) => <button key={item.id} type="button" role="tab" aria-selected={selected === item.id} onClick={() => onSelect(item.id)} className={`shrink-0 border-b-2 px-3 py-3 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${selected === item.id ? "border-blue-700 text-blue-800" : "border-transparent text-slate-600 hover:text-slate-900"}`}>{item.label}</button>)}
  </div>;
}

function FilterToolbar({
  search,
  setSearch,
  project,
  setProject,
  paymentType,
  setPaymentType,
  status,
  setStatus,
  statuses,
  from,
  setFrom,
  to,
  setTo,
  onReset,
  searchLabel,
}: {
  search: string;
  setSearch: (value: string) => void;
  project: string;
  setProject: (value: string) => void;
  paymentType: string;
  setPaymentType: (value: string) => void;
  status: string;
  setStatus: (value: string) => void;
  statuses: { id: string; label: string }[];
  from: string;
  setFrom: (value: string) => void;
  to: string;
  setTo: (value: string) => void;
  onReset: () => void;
  searchLabel: string;
}) {
  const projects = [...new Set(demoPaymentRecords.map((record) => record.project))];
  return <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(210px,1.5fr)_minmax(135px,.9fr)_minmax(130px,.8fr)_minmax(150px,.9fr)_minmax(235px,1.2fr)_auto]">
    <label className="min-w-0"><span className="sr-only">{searchLabel}</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={searchLabel} className="h-10 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100" /></label>
    <select aria-label="Project filter" value={project} onChange={(event) => setProject(event.target.value)} className="h-10 min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm"><option value="all">All Projects</option>{projects.map((name) => <option key={name}>{name}</option>)}</select>
    <select aria-label="Payment type filter" value={paymentType} onChange={(event) => setPaymentType(event.target.value)} className="h-10 min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm"><option value="all">All Types</option><option value="Booking">Booking</option><option value="Installment">Installment</option></select>
    <select aria-label="Payment status filter" value={status} onChange={(event) => setStatus(event.target.value)} className="h-10 min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm">{statuses.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select>
    <div className="grid min-w-0 grid-cols-2 gap-1">
      <label className="flex h-10 min-w-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 text-[11px] text-slate-500">From<input aria-label="Date from" type="date" value={from} onChange={(event) => setFrom(event.target.value)} className="min-w-0 flex-1 text-xs text-slate-700" /></label>
      <label className="flex h-10 min-w-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 text-[11px] text-slate-500">To<input aria-label="Date to" type="date" value={to} onChange={(event) => setTo(event.target.value)} className="min-w-0 flex-1 text-xs text-slate-700" /></label>
    </div>
    <button type="button" onClick={onReset} className="h-10 rounded-lg border border-blue-200 bg-white px-3 text-xs font-semibold text-blue-800 hover:bg-blue-50"><Icon name="activity" className="mr-1 inline h-4 w-4" />Reset</button>
  </div>;
}

function PageHeader({ section }: { section: PaymentSection }) {
  const screen = PAYMENT_SCREENS.find((item) => item.id === section)!;
  return <>
    <nav aria-label="Breadcrumb" className="mb-2 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600 sm:text-sm">
      <Link href="/" className="hover:text-blue-800">Home</Link><span aria-hidden="true">›</span><Link href="/admin/payments" className="hover:text-blue-800">Payments</Link><span aria-hidden="true">›</span><span aria-current="page" className="text-slate-900">{screen.label}</span>
    </nav>
    <header className="relative isolate overflow-hidden rounded-xl border border-blue-100 bg-blue-50 px-5 py-5 shadow-sm sm:px-7 sm:py-6">
      <div className="absolute inset-0 -z-10 bg-cover bg-center opacity-30" style={{ backgroundImage: "linear-gradient(90deg, #dbe8fb 0%, rgba(219,232,251,.78) 55%, rgba(219,232,251,.1) 100%), url('/login-residence.png')" }} />
      <div className="flex items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/90 text-blue-700 shadow-sm"><Icon name={screen.icon} className="h-7 w-7" /></span>
        <div className="min-w-0"><h1 className="text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl">{screen.label}</h1><p className="mt-1 max-w-3xl text-sm leading-5 text-slate-700 sm:text-base">{screen.description}</p></div>
      </div>
    </header>
  </>;
}

function PreviewBanner() {
  return <div className="flex flex-wrap items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-950">
    <span className="inline-flex shrink-0 items-center rounded-full bg-amber-200 px-2.5 py-1 font-extrabold uppercase tracking-wide text-amber-950">Demo Preview</span>
    <p>All names, IDs, payments, schedules and totals on this module are fictional examples for UI review. They are not company records; no financial actions are saved.</p>
  </div>;
}

function EmptyDetails({ title, message }: { title: string; message: string }) {
  return <aside className="min-w-0 rounded-xl border border-blue-100 bg-white p-4 shadow-sm"><h2 className="font-bold text-slate-900">{title}</h2><p className="mt-3 text-sm leading-5 text-slate-500">{message}</p></aside>;
}

function PaymentDetailsPanel({ record, section, onAction, onClose }: { record: PaymentRecord; section: PaymentSection; onAction: (message: string) => void; onClose: () => void }) {
  const steps = [
    { label: "Submitted", done: true, date: record.submittedOn },
    { label: "Verified", done: Boolean(record.verifiedOn), date: record.verifiedOn },
    { label: "Approved", done: record.status === "APPROVED", date: record.approvedOn },
  ];
  const actionMessage = "Demo Preview only. This financial action is disabled; no payment record was changed or saved.";
  return <aside className="min-w-0 rounded-xl border border-blue-100 bg-white p-4 shadow-sm">
    <div className="flex flex-wrap items-start justify-between gap-2"><div className="flex min-w-0 items-center gap-3"><Avatar name={record.customerName} /><div className="min-w-0"><h2 className="font-bold text-slate-900">Payment Details</h2><p className="break-all text-xs text-slate-500">{record.id}</p></div></div><div className="flex items-center gap-2"><StatusBadge status={record.status} /><button type="button" onClick={onClose} aria-label="Close payment details" className="rounded px-2 py-1 text-slate-500 hover:bg-slate-100">×</button></div></div>
    <div className="mt-3 inline-flex rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-900">Demo record</div>
    <dl className="mt-3 divide-y divide-slate-100 text-xs sm:text-sm">
      {[
        ["Customer", record.customerName],
        ["Customer ID", record.customerId],
        ["Booking ID", record.bookingId],
        ["Project / Plot", `${record.project} / ${record.plot}`],
        ["Payment Type", record.paymentType],
        ["Payment Date", dateLabel(record.paymentDate)],
        ["Payment Method", record.paymentMethod],
        ["Submitted On", dateLabel(record.submittedOn, true)],
        ["Verified By", record.verifiedBy ?? "—"],
        ["Approved By", record.approvedBy ?? "—"],
        ["Transaction Ref.", record.externalReference],
      ].map(([label, value]) => <div key={label} className="flex justify-between gap-3 py-2"><dt className="shrink-0 text-slate-600">{label}</dt><dd className="max-w-[62%] break-words text-right font-semibold text-slate-900">{value}</dd></div>)}
    </dl>
    <section className="mt-3 rounded-lg border border-slate-200 p-3">
      <h3 className="text-sm font-bold text-slate-900">Payment Breakdown</h3>
      <div className="mt-2 space-y-2 text-xs"><p className="flex justify-between gap-3"><span>Agreement Value</span><strong>{money(record.agreementValue)}</strong></p><p className="flex justify-between gap-3"><span>Payment Amount</span><strong className="text-slate-950">{money(record.amount)}</strong></p><p className="flex justify-between gap-3 border-t border-slate-100 pt-2"><span>Payment Status</span><StatusBadge status={record.status} /></p></div>
    </section>
    <section className="mt-3 rounded-lg border border-slate-200 p-3">
      <h3 className="text-sm font-bold text-slate-900">Approval Workflow</h3>
      <div className="mt-3 grid grid-cols-3 gap-1">{steps.map((step) => <div key={step.label} className="relative text-center"><span className={`mx-auto flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${step.done ? "bg-green-100 text-green-800" : "bg-slate-100 text-slate-500"}`}><Icon name={step.done ? "checkCircle" : "clock"} className="h-4 w-4" /></span><p className={`mt-1 text-[10px] font-semibold ${step.done ? "text-green-800" : "text-slate-500"}`}>{step.label}</p><p className="text-[9px] text-slate-500">{dateLabel(step.date)}</p></div>)}</div>
    </section>
    {record.reason && <section className="mt-3 rounded-lg border border-rose-100 bg-rose-50 p-3"><h3 className="text-xs font-bold text-rose-900">{record.status === "CORRECTION" ? "Correction Required" : "Reason"}</h3><p className="mt-1 text-xs leading-5 text-rose-800">{record.reason}</p>{record.remarks && <p className="mt-1 text-xs leading-5 text-slate-600">{record.remarks}</p>}</section>}
    <div className="mt-4 flex flex-wrap gap-2">
      {section === "pending-verification" && <><PreviewAction tone="green" onClick={() => onAction(actionMessage)}>Verify</PreviewAction><PreviewAction tone="red" onClick={() => onAction(actionMessage)}>Request Correction</PreviewAction></>}
      {section === "approval-queue" && <><PreviewAction tone="green" onClick={() => onAction(actionMessage)}>Approve</PreviewAction><PreviewAction tone="red" onClick={() => onAction(actionMessage)}>Reject</PreviewAction></>}
      {section === "approved" && <PreviewAction onClick={() => onAction("Demo receipt preview only. No receipt document was issued.")}><Icon name="list" className="h-4 w-4" />Preview Receipt</PreviewAction>}
      {section === "rejected-correction" && <PreviewAction onClick={() => onAction(actionMessage)}>Request Resubmission</PreviewAction>}
      {section === "records" && <PreviewAction onClick={() => onAction("This is an illustrative demo record; no backend record was opened.")}>View Record</PreviewAction>}
    </div>
  </aside>;
}

function initialsName(name: string) {
  return <div className="flex min-w-0 items-center gap-2"><Avatar name={name} /><span className="min-w-0"><strong className="block truncate">{name}</strong></span></div>;
}

function paymentRecordsForSection(section: PaymentSection) {
  if (section === "pending-verification") return demoPaymentRecords.filter((row) => row.status === "PENDING_VERIFICATION");
  if (section === "approval-queue") return demoPaymentRecords.filter((row) => row.status === "APPROVAL_QUEUE");
  if (section === "approved") return demoPaymentRecords.filter((row) => row.status === "APPROVED");
  if (section === "rejected-correction") return demoPaymentRecords.filter((row) => row.status === "REJECTED" || row.status === "CORRECTION");
  return demoPaymentRecords;
}

const paymentStatusOptions = [
  { id: "all", label: "All Statuses" },
  { id: "PENDING_VERIFICATION", label: "Pending Verification" },
  { id: "APPROVAL_QUEUE", label: "Approval Queue" },
  { id: "APPROVED", label: "Approved" },
  { id: "REJECTED", label: "Rejected" },
  { id: "CORRECTION", label: "Correction" },
];

function recordSummary(section: PaymentSection, rows: PaymentRecord[]): SummaryItem[] {
  const amount = (status: PaymentStatus) => rows.filter((item) => item.status === status).reduce((sum, item) => sum + item.amount, 0);
  const count = (status: PaymentStatus) => rows.filter((item) => item.status === status).length;
  if (section === "pending-verification") return [
    { label: "Pending Verification", value: String(count("PENDING_VERIFICATION")), detail: "Demo payment rows", icon: "clock", tone: "blue" },
    { label: "Pending Amount", value: money(amount("PENDING_VERIFICATION")), detail: "Illustrative amount", icon: "coins", tone: "green" },
    { label: "Oldest Pending", value: `${Math.max(0, ...rows.filter((item) => item.status === "PENDING_VERIFICATION").map((item) => daysSince(item.submittedOn)))} days`, detail: "Demo dates only", icon: "clock", tone: "amber" },
    { label: "Average Verification", value: averageDurationLabel(demoPaymentRecords.filter((row) => row.verifiedOn), (row) => row.submittedOn, (row) => row.verifiedOn), detail: "Calculated from demo rows", icon: "hourglass", tone: "purple" },
  ];
  if (section === "approval-queue") return [
    { label: "In Approval Queue", value: String(count("APPROVAL_QUEUE")), detail: "Demo payment rows", icon: "approval", tone: "blue" },
    { label: "Queue Amount", value: money(amount("APPROVAL_QUEUE")), detail: "Illustrative amount", icon: "coins", tone: "green" },
    { label: "Oldest in Queue", value: `${Math.max(0, ...rows.filter((item) => item.status === "APPROVAL_QUEUE").map((item) => daysSince(item.verifiedOn ?? item.submittedOn)))} days`, detail: "Demo dates only", icon: "clock", tone: "amber" },
    { label: "Avg. Approval Time", value: averageDurationLabel(demoPaymentRecords.filter((row) => row.status === "APPROVED"), (row) => row.verifiedOn, (row) => row.approvedOn), detail: "Calculated from demo rows", icon: "hourglass", tone: "purple" },
  ];
  if (section === "approved") return [
    { label: "Approved Payments", value: String(count("APPROVED")), detail: "Demo payment rows", icon: "layers", tone: "blue" },
    { label: "Approved Amount", value: money(amount("APPROVED")), detail: "Illustrative amount", icon: "coins", tone: "green" },
    { label: "Approved This Month", value: money(rows.filter((item) => item.status === "APPROVED" && item.paymentDate.startsWith("2026-12")).reduce((sum, item) => sum + item.amount, 0)), detail: "Demo period", icon: "bookings", tone: "amber" },
    { label: "Collection vs Agreement", value: `${Math.round(demoEmiPlans.reduce((sum, row) => sum + row.totalPaid, 0) / demoEmiPlans.reduce((sum, row) => sum + row.agreementValue, 0) * 1000) / 10}%`, detail: "Demo schedule ratio", icon: "reports", tone: "purple" },
  ];
  if (section === "rejected-correction") return [
    { label: "Rejected / Correction", value: String(rows.length), detail: "Demo payment rows", icon: "layers", tone: "blue" },
    { label: "Affected Amount", value: money(rows.reduce((sum, item) => sum + item.amount, 0)), detail: "Illustrative amount", icon: "close", tone: "red" },
    { label: "Sent for Correction", value: String(count("CORRECTION")), detail: "Demo requests", icon: "activity", tone: "amber" },
    { label: "Rejected", value: String(count("REJECTED")), detail: "Demo records", icon: "close", tone: "purple" },
  ];
  return [
    { label: "Payment Records", value: String(rows.length), detail: "Demo payment rows", icon: "layers", tone: "blue" },
    { label: "Approved Amount", value: money(amount("APPROVED")), detail: "Illustrative amount", icon: "checkCircle", tone: "green" },
    { label: "Pending Amount", value: money(amount("PENDING_VERIFICATION") + amount("APPROVAL_QUEUE")), detail: "Illustrative amount", icon: "clock", tone: "amber" },
    { label: "Rejected Amount", value: money(amount("REJECTED") + amount("CORRECTION")), detail: "Illustrative amount", icon: "close", tone: "red" },
  ];
}

function PaymentRecordsScreen({ section, notify }: { section: PaymentSection; notify: (message: string) => void }) {
  const baseRows = paymentRecordsForSection(section);
  const [search, setSearch] = useState("");
  const [project, setProject] = useState("all");
  const [paymentType, setPaymentType] = useState("all");
  const [status, setStatus] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [tab, setTab] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const tabs = section === "records"
    ? [{ id: "all", label: "All Payments" }, { id: "pending", label: "Pending Verification" }, { id: "queue", label: "Approval Queue" }, { id: "approved", label: "Approved" }, { id: "rejected", label: "Rejected / Correction" }]
    : section === "rejected-correction"
      ? [{ id: "all", label: "Rejected / Correction" }, { id: "REJECTED", label: "Rejected" }, { id: "CORRECTION", label: "Correction" }]
      : [{ id: "all", label: section === "pending-verification" ? "Pending Verification" : section === "approval-queue" ? "In Approval Queue" : "Approved Payments" }, { id: "Booking", label: "Booking Payments" }, { id: "Installment", label: "Installments" }];

  const filtered = useMemo(() => baseRows.filter((row) => {
    const searchText = search.trim().toLowerCase();
    const matchesText = !searchText || [row.id, row.customerName, row.customerId, row.bookingId, row.project, row.plot, row.externalReference].some((value) => value.toLowerCase().includes(searchText));
    const matchesTab = tab === "all"
      || (section === "records" && tab === "pending" && row.status === "PENDING_VERIFICATION")
      || (section === "records" && tab === "queue" && row.status === "APPROVAL_QUEUE")
      || (section === "records" && tab === "approved" && row.status === "APPROVED")
      || (section === "records" && tab === "rejected" && (row.status === "REJECTED" || row.status === "CORRECTION"))
      || (section === "rejected-correction" && row.status === tab)
      || (tab === "Booking" && row.paymentType === "Booking")
      || (tab === "Installment" && row.paymentType === "Installment");
    const date = datePart(row.paymentDate);
    return matchesText && matchesTab && (project === "all" || row.project === project)
      && (paymentType === "all" || row.paymentType === paymentType)
      && (status === "all" || row.status === status)
      && (!from || date >= from) && (!to || date <= to);
  }), [baseRows, from, paymentType, project, search, section, status, tab, to]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const selected = filtered.find((row) => row.id === selectedId) ?? null;
  const identityColumns: TableColumn<PaymentRecord>[] = [
    { label: "#", render: (_row, index) => (currentPage - 1) * pageSize + index + 1 },
    { label: "Receipt ID", render: (row) => <span className="font-semibold">{row.id}</span> },
    { label: "Customer / ID", render: (row) => <div className="flex items-center gap-2">{initialsName(row.customerName)}<span className="sr-only">{row.customerId}</span></div> },
    { label: "Booking ID", render: (row) => <span className="whitespace-nowrap">{row.bookingId}</span> },
    { label: "Project / Plot", render: (row) => <span className="whitespace-nowrap">{row.project} / {row.plot}</span> },
    { label: "Payment Type", render: (row) => <span className="rounded-md bg-blue-50 px-2 py-1 text-[11px] font-semibold text-blue-800">{row.paymentType}</span> },
    { label: "Amount", render: (row) => <span className="whitespace-nowrap font-bold">{money(row.amount)}</span> },
  ];
  const viewAction: TableColumn<PaymentRecord> = { label: "Action", render: (row) => <PreviewAction onClick={() => setSelectedId(row.id)}>View</PreviewAction> };
  const columns: TableColumn<PaymentRecord>[] = section === "pending-verification"
    ? [...identityColumns, { label: "Payment Date", render: (row) => dateLabel(row.paymentDate) }, { label: "Submitted On", render: (row) => dateLabel(row.submittedOn, true) }, { label: "Days Pending", render: (row) => { const days = daysSince(row.submittedOn); return <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${days >= 5 ? "bg-rose-100 text-rose-800" : "bg-amber-100 text-amber-900"}`}>{days} days</span>; } }, { label: "Action", render: (row) => <div className="flex gap-1"><PreviewAction onClick={() => setSelectedId(row.id)}>View</PreviewAction><PreviewAction tone="green" onClick={() => notify("Demo Preview only. Verification was not performed.")}>Verify</PreviewAction></div> }]
    : section === "approval-queue"
      ? [...identityColumns, { label: "Verified On", render: (row) => dateLabel(row.verifiedOn, true) }, { label: "Verified By", render: (row) => row.verifiedBy ?? "—" }, { label: "Action", render: (row) => <div className="flex gap-1"><PreviewAction onClick={() => setSelectedId(row.id)}>View</PreviewAction><PreviewAction tone="green" onClick={() => notify("Demo Preview only. Approval was not submitted.")}>Approve</PreviewAction></div> }]
      : section === "approved"
        ? [...identityColumns, { label: "Payment Mode", render: (row) => row.paymentMethod }, { label: "Approved On", render: (row) => dateLabel(row.approvedOn, true) }, { label: "Approved By", render: (row) => row.approvedBy ?? "—" }, { label: "Status", render: (row) => <StatusBadge status={row.status} /> }, { label: "Action", render: (row) => <PreviewAction onClick={() => notify(`Demo receipt preview only for ${row.id}. No receipt was issued.`)}>Receipt</PreviewAction> }]
        : section === "rejected-correction"
          ? [...identityColumns, { label: "Status", render: (row) => <StatusBadge status={row.status} /> }, { label: "Reason / Remarks", render: (row) => <span className="max-w-[220px] whitespace-normal text-xs">{row.reason ?? row.remarks ?? "—"}</span> }, { label: "Action", render: (row) => <div className="flex gap-1"><PreviewAction onClick={() => setSelectedId(row.id)}>View</PreviewAction><PreviewAction onClick={() => notify(`Demo Preview only. Resubmission was not requested for ${row.id}.`)}>Resubmission</PreviewAction></div> }]
          : [...identityColumns, { label: "Payment Date", render: (row) => dateLabel(row.paymentDate) }, { label: "Payment Mode", render: (row) => row.paymentMethod }, { label: "Status", render: (row) => <StatusBadge status={row.status} /> }, viewAction];

  const reset = () => { setSearch(""); setProject("all"); setPaymentType("all"); setStatus("all"); setFrom(""); setTo(""); setTab("all"); setPage(1); setSelectedId(null); };
  const summaryRows = recordSummary(section, baseRows);
  const title = section === "records" ? "All Payment Records" : section === "pending-verification" ? "Pending Verification" : section === "approval-queue" ? "Approval Queue" : section === "approved" ? "Approved Payments" : "Rejected / Correction";

  return <div className="space-y-4">
    <SummaryCards items={summaryRows} />
    <section className="min-w-0 rounded-xl border border-slate-200 bg-white px-3 shadow-sm sm:px-4"><Tabs items={tabs} selected={tab} onSelect={(value) => { setTab(value); setPage(1); }} label={`${title} views`} /></section>
    <div className={selected ? "grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_340px]" : "min-w-0"}>
      <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><div><h2 className="text-base font-bold text-slate-900">{title}</h2><p className="mt-1 text-xs text-slate-500">Sample rows are fictional and searchable only in this browser preview.</p></div><span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-900">Demo Preview</span></div>
        <FilterToolbar search={search} setSearch={(value) => { setSearch(value); setPage(1); }} project={project} setProject={(value) => { setProject(value); setPage(1); }} paymentType={paymentType} setPaymentType={(value) => { setPaymentType(value); setPage(1); }} status={status} setStatus={(value) => { setStatus(value); setPage(1); }} statuses={paymentStatusOptions} from={from} setFrom={(value) => { setFrom(value); setPage(1); }} to={to} setTo={(value) => { setTo(value); setPage(1); }} onReset={reset} searchLabel="Search receipt ID, customer, booking or UTR…" />
        <div className="mt-4"><DataTable rows={visible} columns={columns} selectedId={selected?.id} onSelect={(row) => setSelectedId(row.id)} emptyMessage="Try changing the search text, project, status or date range." /></div>
        <div className="mt-3"><Pagination total={filtered.length} page={currentPage} setPage={setPage} pageSize={pageSize} setPageSize={setPageSize} /></div>
      </section>
      {selected && <PaymentDetailsPanel record={selected} section={section} onAction={notify} onClose={() => setSelectedId(null)} />}
    </div>
  </div>;
}

function PaymentOverview({ onNavigate }: { onNavigate: (section: PaymentSection) => void }) {
  const totalAgreement = [...new Map(demoPaymentRecords.map((row) => [row.bookingId, row.agreementValue])).values()].reduce((sum, value) => sum + value, 0);
  const approvedAmount = demoPaymentRecords.filter((row) => row.status === "APPROVED").reduce((sum, row) => sum + row.amount, 0);
  const pendingVerification = demoPaymentRecords.filter((row) => row.status === "PENDING_VERIFICATION");
  const approvalQueue = demoPaymentRecords.filter((row) => row.status === "APPROVAL_QUEUE");
  const outstanding = Math.max(0, totalAgreement - approvedAmount);
  const summary: SummaryItem[] = [
    { label: "Agreement Value", value: money(totalAgreement), detail: "Demo bookings only", icon: "layers", tone: "blue" },
    { label: "Total Received", value: money(approvedAmount), detail: "Demo approved payments", icon: "payments", tone: "green" },
    { label: "Pending Verification", value: money(pendingVerification.reduce((sum, row) => sum + row.amount, 0)), detail: `${pendingVerification.length} demo rows`, icon: "clock", tone: "amber" },
    { label: "Approval Queue", value: money(approvalQueue.reduce((sum, row) => sum + row.amount, 0)), detail: `${approvalQueue.length} demo rows`, icon: "approval", tone: "purple" },
    { label: "Outstanding Balance", value: money(outstanding), detail: "Illustrative calculation", icon: "coins", tone: "red" },
  ];
  const statusItems = [
    { label: "Approved", status: "APPROVED", tone: "#16a34a" },
    { label: "Pending Verification", status: "PENDING_VERIFICATION", tone: "#f59e0b" },
    { label: "Approval Queue", status: "APPROVAL_QUEUE", tone: "#2563eb" },
    { label: "Rejected / Correction", status: "REJECTED", tone: "#ef4444" },
  ];
  const totalForRing = demoPaymentRecords.reduce((sum, row) => sum + row.amount, 0);
  let running = 0;
  const ringStops = statusItems.map((item) => {
    const amount = demoPaymentRecords.filter((row) => item.status === "REJECTED" ? row.status === "REJECTED" || row.status === "CORRECTION" : row.status === item.status).reduce((sum, row) => sum + row.amount, 0);
    const start = running;
    running += totalForRing ? amount / totalForRing * 100 : 0;
    return `${item.tone} ${start.toFixed(1)}% ${running.toFixed(1)}%`;
  }).join(", ");
  const projectRows = [...new Set(demoPaymentRecords.map((row) => row.project))].map((project) => {
    const rows = demoPaymentRecords.filter((row) => row.project === project);
    const agreements = [...new Map(rows.map((row) => [row.bookingId, row.agreementValue])).values()].reduce((sum, value) => sum + value, 0);
    const received = rows.filter((row) => row.status === "APPROVED").reduce((sum, row) => sum + row.amount, 0);
    return { project, agreements, received, outstanding: Math.max(0, agreements - received), collection: agreements ? Math.round(received / agreements * 1000) / 10 : 0 };
  });
  const activities = [...demoPaymentRecords].sort((a, b) => b.submittedOn.localeCompare(a.submittedOn)).slice(0, 4);

  return <div className="space-y-4">
    <SummaryCards items={summary} />
    <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(360px,.9fr)]">
      <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-4 flex items-center gap-2"><Icon name="checkCircle" className="h-5 w-5 text-blue-700" /><div><h2 className="font-bold text-slate-900">Payment Status by Amount</h2><p className="text-[11px] text-slate-500">Illustrative split of demo payment rows</p></div></div>
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-center">
          <div className="relative h-40 w-40 shrink-0 rounded-full" style={{ background: `conic-gradient(${ringStops})` }} aria-label="Demo payment status amount breakdown"><div className="absolute inset-6 flex flex-col items-center justify-center rounded-full bg-white text-center shadow-inner"><span className="text-[10px] font-bold uppercase text-slate-500">Demo Total</span><strong className="mt-1 text-sm text-slate-900">{money(totalForRing)}</strong><span className="text-[10px] text-slate-500">{demoPaymentRecords.length} rows</span></div></div>
          <div className="w-full max-w-sm space-y-2">{statusItems.map((item) => {
            const rows = demoPaymentRecords.filter((row) => item.status === "REJECTED" ? row.status === "REJECTED" || row.status === "CORRECTION" : row.status === item.status);
            const amount = rows.reduce((sum, row) => sum + row.amount, 0);
            return <div key={item.label} className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2 text-xs"><span className="flex min-w-0 items-center gap-2"><span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: item.tone }} />{item.label}</span><strong className="whitespace-nowrap">{money(amount)} <span className="font-normal text-slate-500">({totalForRing ? Math.round(amount / totalForRing * 1000) / 10 : 0}%)</span></strong></div>;
          })}</div>
        </div>
      </section>
      <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between gap-2"><div><h2 className="font-bold text-slate-900">Recent Demo Activity</h2><p className="text-[11px] text-slate-500">Illustrative payment activity</p></div><button type="button" onClick={() => onNavigate("records")} className="text-xs font-semibold text-blue-800 hover:underline">View All</button></div>
        <ul className="divide-y divide-slate-100">{activities.map((row) => <li key={row.id} className="flex items-center gap-3 py-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700"><Icon name={row.status === "APPROVED" ? "checkCircle" : row.status === "REJECTED" ? "close" : "clock"} className="h-5 w-5" /></span><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-slate-900">{statusText(row.status)} · {row.id}</p><p className="truncate text-[11px] text-slate-500">{row.customerName} · {money(row.amount)}</p></div><time className="shrink-0 text-[10px] text-slate-500">{dateLabel(row.submittedOn)}</time></li>)}</ul>
      </section>
    </div>
    <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.8fr)_minmax(280px,.8fr)]">
      <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center gap-2"><Icon name="building" className="h-5 w-5 text-blue-700" /><div><h2 className="font-bold text-slate-900">Payments by Project</h2><p className="text-[11px] text-slate-500">Demo payment figures, not company results</p></div></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[600px] text-left text-xs"><thead className="bg-blue-50 text-slate-800"><tr>{["Project", "Agreement Value", "Received", "Outstanding", "Collection"].map((item) => <th key={item} className="px-3 py-2.5">{item}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{projectRows.map((row) => <tr key={row.project}><td className="px-3 py-3 font-semibold">{row.project}</td><td className="px-3 py-3">{money(row.agreements)}</td><td className="px-3 py-3 text-green-800">{money(row.received)}</td><td className="px-3 py-3 text-rose-800">{money(row.outstanding)}</td><td className="min-w-36 px-3 py-3"><div className="flex items-center gap-2"><span>{row.collection}%</span><span className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100"><span className="block h-full rounded-full bg-green-500" style={{ width: `${row.collection}%` }} /></span></div></td></tr>)}</tbody></table></div>
      </section>
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center gap-2"><Icon name="lightning" className="h-5 w-5 text-blue-700" /><h2 className="font-bold text-slate-900">Quick Navigation</h2></div>
        <div className="grid grid-cols-2 gap-2">{PAYMENT_SCREENS.filter((item) => item.id !== "overview").slice(0, 4).map((item) => <Link key={item.id} href={item.href} className="flex min-h-20 flex-col items-center justify-center gap-2 rounded-xl border border-blue-100 bg-white p-3 text-center text-xs font-semibold text-blue-800 shadow-sm transition hover:border-blue-300 hover:bg-blue-50"><Icon name={item.icon} className="h-5 w-5" />{item.label}</Link>)}</div>
        <div className="mt-3 rounded-lg border border-amber-100 bg-amber-50 p-3 text-[11px] leading-5 text-amber-900">No financial action, verification, refund, adjustment or receipt issuance is available in this preview.</div>
      </section>
    </div>
  </div>;
}

function EmiScreen({ notify }: { notify: (message: string) => void }) {
  const [search, setSearch] = useState("");
  const [project, setProject] = useState("all");
  const [status, setStatus] = useState("all");
  const [month, setMonth] = useState("all");
  const [tab, setTab] = useState("schedule");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const duePlans = demoEmiPlans.filter((plan) => plan.status !== "Paid");
  const overduePlans = demoEmiPlans.filter((plan) => plan.status === "Overdue");
  const paidPlans = demoEmiPlans.filter((plan) => plan.status === "Paid");
  const items: SummaryItem[] = [
    { label: "EMI Schedule Rows", value: String(demoEmiPlans.length), detail: "Demo plans", icon: "layers", tone: "blue" },
    { label: "Paid EMIs", value: String(paidPlans.length), detail: "Demo schedule rows", icon: "checkCircle", tone: "green" },
    { label: "Pending EMIs", value: String(demoEmiPlans.filter((plan) => plan.status === "Pending").length), detail: "Demo schedule rows", icon: "clock", tone: "amber" },
    { label: "Overdue EMIs", value: String(overduePlans.length), detail: "Demo schedule rows", icon: "close", tone: "red" },
    { label: "Overdue Amount", value: money(overduePlans.reduce((sum, plan) => sum + plan.amount, 0)), detail: "Illustrative only", icon: "coins", tone: "purple" },
  ];
  const tabs = [{ id: "schedule", label: "EMI Schedule" }, { id: "due", label: "Due EMIs" }, { id: "overdue", label: "Overdue EMIs" }, { id: "paid", label: "Paid EMIs" }];
  const monthOptions = [...new Set(demoEmiPlans.map((plan) => plan.dueDate.slice(0, 7)))];
  const filtered = useMemo(() => demoEmiPlans.filter((plan) => {
    const text = search.trim().toLowerCase();
    const matchesText = !text || [plan.customerName, plan.customerId, plan.bookingId, plan.project, plan.plot].some((value) => value.toLowerCase().includes(text));
    const matchesTab = tab === "schedule" || (tab === "due" && plan.status === "Pending") || (tab === "overdue" && plan.status === "Overdue") || (tab === "paid" && plan.status === "Paid");
    return matchesText && matchesTab && (project === "all" || plan.project === project) && (status === "all" || plan.status === status) && (month === "all" || plan.dueDate.slice(0, 7) === month);
  }), [month, project, search, status, tab]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const selected = filtered.find((plan) => plan.id === selectedId) ?? visible[0] ?? null;
  const columns: TableColumn<EmiPlan>[] = [
    { label: "#", render: (_row, index) => (currentPage - 1) * pageSize + index + 1 },
    { label: "Customer / ID", render: (row) => <div className="flex items-center gap-2"><Avatar name={row.customerName} /><span><strong className="block">{row.customerName}</strong><span className="text-[10px] text-slate-500">{row.customerId}</span></span></div> },
    { label: "Booking ID", render: (row) => row.bookingId },
    { label: "Project / Plot", render: (row) => `${row.project} / ${row.plot}` },
    { label: "EMI No.", render: (row) => `${row.installment} / ${row.totalInstallments}` },
    { label: "Amount", render: (row) => <strong className="whitespace-nowrap">{money(row.amount)}</strong> },
    { label: "Due Date", render: (row) => dateLabel(row.dueDate) },
    { label: "Status", render: (row) => <StatusBadge status={row.status} /> },
    { label: "Action", render: (row) => <PreviewAction onClick={() => setSelectedId(row.id)}>View</PreviewAction> },
  ];
  const reset = () => { setSearch(""); setProject("all"); setStatus("all"); setMonth("all"); setTab("schedule"); setPage(1); setSelectedId(null); };

  return <div className="space-y-4">
    <SummaryCards items={items} />
    <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.8fr)_minmax(310px,.8fr)]">
      <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
        <Tabs items={tabs} selected={tab} onSelect={(value) => { setTab(value); setPage(1); }} label="EMI status" />
        <div className="mt-3 grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(200px,1.5fr)_minmax(140px,.9fr)_minmax(140px,.9fr)_minmax(145px,.9fr)_auto]">
          <input aria-label="Search EMI schedule" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search customer, booking or plot…" className="h-10 min-w-0 rounded-lg border border-slate-200 px-3 text-sm" />
          <select aria-label="Project filter" value={project} onChange={(event) => { setProject(event.target.value); setPage(1); }} className="h-10 min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm"><option value="all">All Projects</option>{[...new Set(demoEmiPlans.map((plan) => plan.project))].map((name) => <option key={name}>{name}</option>)}</select>
          <select aria-label="EMI status filter" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="h-10 min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm"><option value="all">All Statuses</option><option>Paid</option><option>Pending</option><option>Overdue</option></select>
          <select aria-label="Due month filter" value={month} onChange={(event) => { setMonth(event.target.value); setPage(1); }} className="h-10 min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm"><option value="all">All Due Months</option>{monthOptions.map((value) => <option key={value} value={value}>{new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric" }).format(new Date(`${value}-01T00:00:00`))}</option>)}</select>
          <button type="button" onClick={reset} className="h-10 rounded-lg border border-blue-200 px-3 text-xs font-semibold text-blue-800">Reset</button>
        </div>
        <p className="mt-2 text-[11px] text-slate-500">Sample EMI schedule only. No reminders, collections or schedule updates are sent.</p>
        <div className="mt-3"><DataTable rows={visible} columns={columns} selectedId={selected?.id} onSelect={(row) => setSelectedId(row.id)} emptyMessage="Change the selected status or filters to see the sample schedule." /></div>
        <div className="mt-3"><Pagination total={filtered.length} page={currentPage} setPage={setPage} pageSize={pageSize} setPageSize={setPageSize} /></div>
      </section>
      <EmiDetails plan={selected} notify={notify} />
    </div>
    <p className="text-[11px] text-slate-500">Due rows: {duePlans.length} · Overdue rows: {overduePlans.length} · Paid rows: {paidPlans.length}. Counts and amounts above are demo-only.</p>
  </div>;
}

function EmiDetails({ plan, notify }: { plan: EmiPlan | null; notify: (message: string) => void }) {
  if (!plan) return <EmptyDetails title="EMI Details" message="No demo installment matches the current filters." />;
  const progress = Math.round(plan.installment / plan.totalInstallments * 100);
  const outstanding = Math.max(0, plan.agreementValue - plan.totalPaid);
  return <aside className="min-w-0 rounded-xl border border-blue-100 bg-white p-4 shadow-sm">
    <div className="flex items-center gap-3"><Avatar name={plan.customerName} /><div className="min-w-0 flex-1"><h2 className="font-bold text-slate-900">EMI Details</h2><p className="text-xs text-slate-500">{plan.customerName} · {plan.customerId}</p></div><StatusBadge status={plan.status} /></div>
    <dl className="mt-3 divide-y divide-slate-100 text-xs sm:text-sm">{[["Booking ID", plan.bookingId], ["Project / Plot", `${plan.project} / ${plan.plot}`], ["Agreement Value", money(plan.agreementValue)], ["Total Paid", money(plan.totalPaid)], ["Outstanding Balance", money(outstanding)], ["Next Due", dateLabel(plan.dueDate)], ["EMI Amount", money(plan.amount)]].map(([label, value]) => <div key={label} className="flex justify-between gap-3 py-2"><dt className="text-slate-600">{label}</dt><dd className="text-right font-semibold text-slate-900">{value}</dd></div>)}</dl>
    <section className="mt-4 rounded-lg border border-slate-200 p-3"><div className="flex items-center justify-between gap-2 text-xs"><h3 className="font-bold text-slate-900">EMI Progress</h3><span>{plan.installment} / {plan.totalInstallments} Paid ({progress}%)</span></div><div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-green-500" style={{ width: `${progress}%` }} /></div></section>
    <section className="mt-3 grid grid-cols-3 gap-1 rounded-lg border border-slate-200 p-3 text-center text-[11px]"><div><p className="text-slate-500">Total</p><strong>{plan.totalInstallments}</strong></div><div><p className="text-slate-500">Paid</p><strong className="text-green-700">{plan.installment}</strong></div><div><p className="text-slate-500">Remaining</p><strong className="text-amber-700">{Math.max(0, plan.totalInstallments - plan.installment)}</strong></div></section>
    <PreviewAction onClick={() => notify("Demo Preview only. Opening or updating a schedule does not change any records.")}>View Full EMI Schedule</PreviewAction>
    <p className="mt-3 text-[10px] leading-4 text-slate-500">Fictional customer and schedule data. No payment, reminder or schedule mutation is performed.</p>
  </aside>;
}

function LedgerScreen({ notify }: { notify: (message: string) => void }) {
  const [search, setSearch] = useState("");
  const [project, setProject] = useState("all");
  const [paymentType, setPaymentType] = useState("all");
  const [status, setStatus] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [tab, setTab] = useState("ledger");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const customer = demoLedgerEntries[0];
  const totalReceived = demoLedgerEntries.filter((entry) => entry.status === "APPROVED").reduce((sum, entry) => sum + entry.amount, 0);
  const pendingAmount = demoLedgerEntries.filter((entry) => entry.status !== "APPROVED").reduce((sum, entry) => sum + entry.amount, 0);
  const cards: SummaryItem[] = [
    { label: "Customer", value: customer.customerName, detail: customer.customerId, icon: "customers", tone: "blue" },
    { label: "Booking ID", value: customer.bookingId, detail: "Demo booking", icon: "list", tone: "purple" },
    { label: "Agreement Value", value: money(5000000), detail: "Illustrative value", icon: "layers", tone: "green" },
    { label: "Total Received", value: money(totalReceived), detail: "Approved demo entries", icon: "checkCircle", tone: "blue" },
    { label: "Outstanding Balance", value: money(customer.balance), detail: "Demo ledger balance", icon: "coins", tone: "amber" },
  ];
  const tabs = [{ id: "ledger", label: "Ledger View" }, { id: "emi", label: "EMI Schedule" }];
  const filtered = useMemo(() => demoLedgerEntries.filter((row) => {
    const text = search.trim().toLowerCase();
    const matchesText = !text || [row.customerName, row.customerId, row.bookingId, row.receiptId, row.project, row.description].some((value) => value.toLowerCase().includes(text));
    const date = datePart(row.date);
    return matchesText && (project === "all" || row.project === project) && (paymentType === "all" || row.paymentType === paymentType) && (status === "all" || row.status === status) && (!from || date >= from) && (!to || date <= to);
  }), [from, paymentType, project, search, status, to]);
  const filteredEmi = useMemo(() => demoEmiPlans.filter((row) => {
    const text = search.trim().toLowerCase();
    const matchesText = !text || [row.customerName, row.customerId, row.bookingId, row.project, row.plot].some((value) => value.toLowerCase().includes(text));
    const date = datePart(row.dueDate);
    return row.customerId === customer.customerId && matchesText && (project === "all" || row.project === project)
      && (paymentType === "all" || paymentType === "Installment")
      && (status === "all" || row.status === status)
      && (!from || date >= from) && (!to || date <= to);
  }), [customer.customerId, from, paymentType, project, search, status, to]);
  const pageRows = tab === "ledger" ? filtered : filteredEmi;
  const pageCount = Math.max(1, Math.ceil(pageRows.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleLedger = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const visibleEmi = filteredEmi.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const columns: TableColumn<LedgerEntry>[] = [
    { label: "#", render: (_row, index) => (currentPage - 1) * pageSize + index + 1 },
    { label: "Transaction Date", render: (row) => dateLabel(row.date) },
    { label: "Receipt ID", render: (row) => <span className="font-semibold">{row.receiptId}</span> },
    { label: "Payment Type", render: (row) => row.paymentType },
    { label: "Description", render: (row) => row.description },
    { label: "Amount", render: (row) => <strong>{money(row.amount)}</strong> },
    { label: "Status", render: (row) => <StatusBadge status={row.status} /> },
    { label: "Balance", render: (row) => <strong>{money(row.balance)}</strong> },
  ];
  const emiColumns: TableColumn<EmiPlan>[] = [
    { label: "EMI No.", render: (row) => `${row.installment} / ${row.totalInstallments}` },
    { label: "Due Date", render: (row) => dateLabel(row.dueDate) },
    { label: "Amount", render: (row) => money(row.amount) },
    { label: "Status", render: (row) => <StatusBadge status={row.status} /> },
  ];
  const reset = () => { setSearch(""); setProject("all"); setPaymentType("all"); setStatus("all"); setFrom(""); setTo(""); setPage(1); };
  const ledgerStatuses = [...paymentStatusOptions, { id: "Paid", label: "Paid" }, { id: "Pending", label: "Pending" }, { id: "Overdue", label: "Overdue" }];
  const collectionProgress = Math.min(100, Math.round(totalReceived / 5000000 * 1000) / 10);

  return <div className="space-y-4">
    <SummaryCards items={cards} />
    <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
      <Tabs items={tabs} selected={tab} onSelect={(value) => { setTab(value); setPage(1); }} label="Ledger display" />
      <div className="mt-3"><FilterToolbar search={search} setSearch={(value) => { setSearch(value); setPage(1); }} project={project} setProject={(value) => { setProject(value); setPage(1); }} paymentType={paymentType} setPaymentType={(value) => { setPaymentType(value); setPage(1); }} status={status} setStatus={(value) => { setStatus(value); setPage(1); }} statuses={ledgerStatuses} from={from} setFrom={(value) => { setFrom(value); setPage(1); }} to={to} setTo={(value) => { setTo(value); setPage(1); }} onReset={reset} searchLabel="Search customer, booking or receipt ID…" /></div>
      <div className="mt-3 flex justify-end"><PreviewAction onClick={() => notify("Demo export preview only. No ledger file was generated.")}><Icon name="reports" className="h-4 w-4" />Export Ledger</PreviewAction></div>
      <div className="mt-3">
        {tab === "ledger"
          ? <DataTable rows={visibleLedger} columns={columns} emptyMessage="No demo ledger rows match the selected filters." />
          : <DataTable rows={visibleEmi} columns={emiColumns} emptyMessage="No demo EMI schedule rows are available for this booking." />}
      </div>
      <div className="mt-3"><Pagination total={pageRows.length} page={currentPage} setPage={setPage} pageSize={pageSize} setPageSize={setPageSize} /></div>
    </section>
    <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,.8fr)]">
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><div className="mb-3 flex items-center gap-2"><Icon name="reports" className="h-5 w-5 text-blue-700" /><h2 className="font-bold text-slate-900">Payment Summary · Demo Booking</h2></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[["Agreement Value", money(5000000)], ["Total Received", money(totalReceived)], ["Pending / In Process", money(pendingAmount)], ["Outstanding Balance", money(customer.balance)]].map(([label, value]) => <div key={label} className="min-w-0 border-r border-slate-100 pr-2 last:border-0"><p className="text-[11px] text-slate-500">{label}</p><strong className="mt-1 block truncate text-sm text-slate-900">{value}</strong></div>)}</div></section>
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex items-center justify-between gap-2"><div className="flex items-center gap-2"><Icon name="clock" className="h-5 w-5 text-blue-700" /><h2 className="font-bold text-slate-900">Collection Progress</h2></div><span className="text-sm font-bold">{collectionProgress}%</span></div><div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-green-500" style={{ width: `${collectionProgress}%` }} /></div><p className="mt-2 text-[11px] leading-4 text-slate-500">Calculated from fictional ledger rows. Export and payment actions are not connected.</p></section>
    </div>
  </div>;
}

function RefundsScreen({ notify }: { notify: (message: string) => void }) {
  const [search, setSearch] = useState("");
  const [project, setProject] = useState("all");
  const [requestType, setRequestType] = useState("all");
  const [status, setStatus] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [tab, setTab] = useState("requests");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const approved = demoRefundRequests.filter((row) => row.status === "Approved");
  const pending = demoRefundRequests.filter((row) => row.status === "Pending");
  const rejected = demoRefundRequests.filter((row) => row.status === "Rejected");
  const tabs = [{ id: "requests", label: "Refund Requests" }, { id: "adjustments", label: "Adjustments" }, { id: "approved", label: "Approved" }, { id: "rejected", label: "Rejected" }];
  const metrics: SummaryItem[] = [
    { label: "Total Requests", value: String(demoRefundRequests.length), detail: "Demo rows", icon: "layers", tone: "blue" },
    { label: "Approved", value: String(approved.length), detail: "Demo requests", icon: "checkCircle", tone: "green" },
    { label: "Pending Approval", value: String(pending.length), detail: "Demo requests", icon: "clock", tone: "amber" },
    { label: "Rejected", value: String(rejected.length), detail: "Demo requests", icon: "close", tone: "red" },
    { label: "Total Request Amount", value: money(demoRefundRequests.reduce((sum, row) => sum + row.amount, 0)), detail: "Illustrative only", icon: "coins", tone: "purple" },
  ];
  const filtered = useMemo(() => demoRefundRequests.filter((row) => {
    const text = search.trim().toLowerCase();
    const matchesText = !text || [row.id, row.customerName, row.customerId, row.bookingId, row.project, row.reason].some((value) => value.toLowerCase().includes(text));
    const date = datePart(row.requestedOn);
    const matchesTab = tab === "requests" || (tab === "adjustments" && row.requestType === "Adjustment") || (tab === "approved" && row.status === "Approved") || (tab === "rejected" && row.status === "Rejected");
    return matchesText && matchesTab && (project === "all" || row.project === project) && (requestType === "all" || row.requestType === requestType) && (status === "all" || row.status === status) && (!from || date >= from) && (!to || date <= to);
  }), [from, project, requestType, search, status, tab, to]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const selected = filtered.find((row) => row.id === selectedId) ?? visible[0] ?? null;
  const columns: TableColumn<RefundRequest>[] = [
    { label: "#", render: (_row, index) => (currentPage - 1) * pageSize + index + 1 },
    { label: "Request ID", render: (row) => <strong>{row.id}</strong> },
    { label: "Customer / ID", render: (row) => <div className="flex items-center gap-2"><Avatar name={row.customerName} /><span><strong className="block">{row.customerName}</strong><span className="text-[10px] text-slate-500">{row.customerId}</span></span></div> },
    { label: "Booking ID", render: (row) => row.bookingId },
    { label: "Project / Plot", render: (row) => `${row.project} / ${row.plot}` },
    { label: "Request Type", render: (row) => <span className={`rounded-md px-2 py-1 text-[11px] font-semibold ${row.requestType === "Refund" ? "bg-blue-50 text-blue-800" : "bg-violet-50 text-violet-800"}`}>{row.requestType}</span> },
    { label: "Amount", render: (row) => <strong className="whitespace-nowrap">{money(row.amount)}</strong> },
    { label: "Status", render: (row) => <StatusBadge status={row.status} /> },
    { label: "Action", render: (row) => <PreviewAction onClick={() => setSelectedId(row.id)}>View</PreviewAction> },
  ];
  const reset = () => { setSearch(""); setProject("all"); setRequestType("all"); setStatus("all"); setFrom(""); setTo(""); setTab("requests"); setPage(1); setSelectedId(null); };

  return <div className="space-y-4">
    <SummaryCards items={metrics} />
    <section className="min-w-0 rounded-xl border border-slate-200 bg-white px-3 shadow-sm sm:px-4"><Tabs items={tabs} selected={tab} onSelect={(value) => { setTab(value); setPage(1); }} label="Refund and adjustment views" /></section>
    <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.8fr)_minmax(310px,.8fr)]">
      <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><div><h2 className="font-bold text-slate-900">Refunds &amp; Adjustments</h2><p className="mt-1 text-xs text-slate-500">All requests are fictional and local to this preview.</p></div><PreviewAction onClick={() => notify("Demo Preview only. A new request was not created or saved.")}>+ New Request</PreviewAction></div>
        <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(210px,1.5fr)_minmax(130px,.8fr)_minmax(140px,.8fr)_minmax(140px,.8fr)_minmax(235px,1.2fr)_auto]">
          <input aria-label="Search refund requests" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search request ID, customer, booking…" className="h-10 min-w-0 rounded-lg border border-slate-200 px-3 text-sm" />
          <select aria-label="Project filter" value={project} onChange={(event) => { setProject(event.target.value); setPage(1); }} className="h-10 min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm"><option value="all">All Projects</option>{[...new Set(demoRefundRequests.map((row) => row.project))].map((name) => <option key={name}>{name}</option>)}</select>
          <select aria-label="Request type filter" value={requestType} onChange={(event) => { setRequestType(event.target.value); setPage(1); }} className="h-10 min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm"><option value="all">All Types</option><option>Refund</option><option>Adjustment</option></select>
          <select aria-label="Refund status filter" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="h-10 min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm"><option value="all">All Statuses</option><option>Pending</option><option>Approved</option><option>Rejected</option></select>
          <div className="grid min-w-0 grid-cols-2 gap-1"><label className="flex h-10 min-w-0 items-center gap-1 rounded-lg border border-slate-200 px-2 text-[11px] text-slate-500">From<input aria-label="Date from" type="date" value={from} onChange={(event) => { setFrom(event.target.value); setPage(1); }} className="min-w-0 flex-1 text-xs" /></label><label className="flex h-10 min-w-0 items-center gap-1 rounded-lg border border-slate-200 px-2 text-[11px] text-slate-500">To<input aria-label="Date to" type="date" value={to} onChange={(event) => { setTo(event.target.value); setPage(1); }} className="min-w-0 flex-1 text-xs" /></label></div>
          <button type="button" onClick={reset} className="h-10 rounded-lg border border-blue-200 px-3 text-xs font-semibold text-blue-800">Reset</button>
        </div>
        <div className="mt-4"><DataTable rows={visible} columns={columns} selectedId={selected?.id} onSelect={(row) => setSelectedId(row.id)} emptyMessage="Change the filters to see the fictional demo requests." /></div>
        <div className="mt-3"><Pagination total={filtered.length} page={currentPage} setPage={setPage} pageSize={pageSize} setPageSize={setPageSize} /></div>
      </section>
      <RefundDetails request={selected} notify={notify} />
    </div>
  </div>;
}

function RefundDetails({ request, notify }: { request: RefundRequest | null; notify: (message: string) => void }) {
  if (!request) return <EmptyDetails title="Request Details" message="No demo request matches the current filters." />;
  const steps = [
    { label: "Requested", done: true },
    { label: "Pending Approval", done: request.status === "Pending" },
    { label: request.status === "Rejected" ? "Rejected" : "Approved", done: request.status !== "Pending" },
    { label: "Completed", done: request.status === "Approved" },
  ];
  const actionMessage = "Demo Preview only. No refund, adjustment, approval or ledger change was executed.";
  return <aside className="min-w-0 rounded-xl border border-blue-100 bg-white p-4 shadow-sm">
    <div className="flex items-start justify-between gap-2"><div><h2 className="font-bold text-slate-900">Request Details</h2><p className="mt-1 break-all text-xs text-slate-500">{request.id}</p></div><StatusBadge status={request.status} /></div>
    <span className="mt-2 inline-flex rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase text-amber-900">Demo request</span>
    <dl className="mt-3 divide-y divide-slate-100 text-xs sm:text-sm">{[
      ["Request Type", request.requestType], ["Customer", `${request.customerName} (${request.customerId})`], ["Booking ID", request.bookingId],
      ["Project / Plot", `${request.project} / ${request.plot}`], ["Requested Amount", money(request.amount)], ["Request Date", dateLabel(request.requestedOn, true)],
      ["Reason", request.reason], ["Remarks", request.remarks],
    ].map(([label, value]) => <div key={label} className="flex justify-between gap-3 py-2"><dt className="shrink-0 text-slate-600">{label}</dt><dd className="max-w-[65%] break-words text-right font-semibold text-slate-900">{value}</dd></div>)}</dl>
    <section className="mt-4 rounded-lg border border-slate-200 p-3"><h3 className="text-sm font-bold text-slate-900">Approval Workflow</h3><div className="mt-3 grid grid-cols-4 gap-1">{steps.map((step) => <div key={step.label} className="text-center"><span className={`mx-auto flex h-7 w-7 items-center justify-center rounded-full ${step.done ? "bg-green-100 text-green-800" : "bg-slate-100 text-slate-500"}`}><Icon name={step.done ? "checkCircle" : "clock"} className="h-4 w-4" /></span><p className="mt-1 text-[9px] font-semibold text-slate-600">{step.label}</p></div>)}</div></section>
    <div className="mt-4 flex flex-wrap gap-2"><PreviewAction tone="green" onClick={() => notify(actionMessage)}>Approve</PreviewAction><PreviewAction tone="red" onClick={() => notify(actionMessage)}>Reject</PreviewAction><PreviewAction onClick={() => notify(actionMessage)}>Request Info</PreviewAction></div>
  </aside>;
}

export default function PaymentsModulePage({ section }: { section: PaymentSection }) {
  const [notice, setNotice] = useState("");
  const notify = (message: string) => setNotice(message);
  const navigate = (nextSection: PaymentSection) => {
    const next = PAYMENT_SCREENS.find((item) => item.id === nextSection);
    if (next) window.location.href = next.href;
  };
  return <div className="mx-auto w-full max-w-[1800px] space-y-4 overflow-x-hidden">
    <PageHeader section={section} />
    <PreviewBanner />
    {notice && <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900"><p>{notice}</p><button type="button" onClick={() => setNotice("")} aria-label="Dismiss message" className="rounded px-2 py-1 font-bold hover:bg-blue-100">Dismiss</button></div>}
    {section === "overview" && <PaymentOverview onNavigate={navigate} />}
    {(["records", "pending-verification", "approval-queue", "approved", "rejected-correction"] as PaymentSection[]).includes(section) && <PaymentRecordsScreen key={section} section={section} notify={notify} />}
    {section === "ledger" && <LedgerScreen key={section} notify={notify} />}
    {section === "emi-management" && <EmiScreen key={section} notify={notify} />}
    {section === "refunds-adjustments" && <RefundsScreen key={section} notify={notify} />}
    <p className="text-center text-[10px] text-slate-500">Demo UI only · Payment actions are unavailable and no data is saved.</p>
  </div>;
}
