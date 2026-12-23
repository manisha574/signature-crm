"use client";

import { useEffect, useMemo, useState } from "react";
import { Icon } from "../icons";

type BookingRecord = {
  id: string;
  associate_account_id: string;
  customer_details: Record<string, unknown>;
  booking_details: Record<string, unknown>;
  booking_amount: number | string;
  eligible_amount: number | string;
  payment_status: string;
  booking_status: string;
  created_at: string;
};

type BookingLedger = {
  booking: { booking_amount: number | string; final_agreed_price_paise: number | string | null };
  payments: Array<{ id: string; amount_paise: number | string; payment_date: string; status: string; payment_method: string }>;
  verifiedCollectedPaise: number;
  outstandingPaise: number;
};

type ApiEnvelope<T> = { success: boolean; data: T | null; error?: { message?: string } | string | null };

const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const dateFormatter = new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" });

function formatRupees(value: number | string | null | undefined) {
  if (value === null || value === undefined || value === "") return "—";
  const amount = Number(value);
  return Number.isFinite(amount) ? currency.format(amount) : "—";
}

function objectValue(source: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const value = source[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
}

function statusStyle(status: string) {
  if (status === "APPROVED") return { label: "Confirmed", className: "bg-green-100 text-green-800" };
  if (status === "PENDING") return { label: "Pending Approval", className: "bg-amber-100 text-amber-800" };
  if (status === "CANCELLED") return { label: "Cancelled", className: "bg-rose-100 text-rose-800" };
  if (status === "REJECTED") return { label: "Rejected", className: "bg-slate-100 text-slate-700" };
  if (status === "REFUNDED") return { label: "Refunded", className: "bg-slate-100 text-slate-700" };
  return { label: status.replaceAll("_", " "), className: "bg-slate-100 text-slate-700" };
}

async function getData<T>(path: string): Promise<T> {
  const response = await fetch(path, { credentials: "include", cache: "no-store" });
  const payload = await response.json().catch(() => null) as ApiEnvelope<T> | null;
  if (!response.ok || !payload?.success || payload.data === null) {
    const message = typeof payload?.error === "object" && payload.error && "message" in payload.error
      ? payload.error.message
      : typeof payload?.error === "string" ? payload.error : "The booking information could not be loaded.";
    throw new Error(message || "The booking information could not be loaded.");
  }
  return payload.data;
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return <div className="grid grid-cols-[minmax(7rem,0.8fr)_minmax(0,1.2fr)] gap-3 border-b border-slate-100 py-3 last:border-0"><dt className="text-sm text-slate-600">{label}</dt><dd className="min-w-0 break-words text-sm font-semibold text-slate-900">{value}</dd></div>;
}

export default function BookingsList() {
  const [records, setRecords] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [project, setProject] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<BookingRecord | null>(null);
  const [ledger, setLedger] = useState<BookingLedger | null>(null);
  const [ledgerLoading, setLedgerLoading] = useState(false);
  const [ledgerError, setLedgerError] = useState("");

  useEffect(() => {
    let active = true;
    getData<BookingRecord[]>("/api/v1/customer-bookings")
      .then((data) => { if (active) setRecords(data); })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : "Unable to load bookings."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const projects = useMemo(() => Array.from(new Set(records.map((record) => objectValue(record.booking_details, ["projectName", "project", "project_name"])).filter(Boolean))).sort(), [records]);
  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("en-IN");
    return records.filter((record) => {
      const customer = objectValue(record.customer_details, ["fullName", "displayName", "name", "customerName"]);
      const plot = objectValue(record.booking_details, ["plotNumber", "plotNo", "plot_number"]);
      const projectName = objectValue(record.booking_details, ["projectName", "project", "project_name"]);
      const date = record.created_at.slice(0, 10);
      return (!query || [record.id, customer, plot].some((value) => value.toLocaleLowerCase("en-IN").includes(query)))
        && (project === "ALL" || projectName === project)
        && (status === "ALL" || record.booking_status === status)
        && (!dateFrom || date >= dateFrom)
        && (!dateTo || date <= dateTo);
    });
  }, [dateFrom, dateTo, project, records, search, status]);

  const pageSize = 10;
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageRows = filtered.slice((page - 1) * pageSize, page * pageSize);
  const pendingCount = records.filter((record) => record.booking_status === "PENDING").length;

  async function viewBooking(record: BookingRecord) {
    setSelected(record);
    setLedger(null);
    setLedgerError("");
    setLedgerLoading(true);
    try {
      setLedger(await getData<BookingLedger>(`/api/v1/financial/bookings/${encodeURIComponent(record.id)}/ledger`));
    } catch (reason) {
      setLedgerError(reason instanceof Error ? reason.message : "Payment details are unavailable.");
    } finally {
      setLedgerLoading(false);
    }
  }

  const summary: { label: string; value: string; icon: "bookings" | "check" | "hourglass" | "close"; tone: "blue" | "green" | "amber" | "rose" }[] = [
    { label: "Total Bookings", value: "—", icon: "bookings" as const, tone: "blue" },
    { label: "Confirmed", value: "—", icon: "check" as const, tone: "green" },
    { label: "Pending Approval", value: loading ? "…" : String(pendingCount), icon: "hourglass" as const, tone: "amber" },
    { label: "Cancelled", value: "—", icon: "close" as const, tone: "rose" },
  ];
  const summaryTones = {
    blue: "border-blue-100 bg-blue-50 text-blue-700",
    green: "border-green-100 bg-green-50 text-green-700",
    amber: "border-amber-100 bg-amber-50 text-amber-700",
    rose: "border-rose-100 bg-rose-50 text-rose-700",
  };

  return (
    <main className="mx-auto max-w-[1500px] space-y-4 sm:space-y-5">
      <header className="relative isolate flex min-h-[104px] items-center gap-4 overflow-hidden rounded-card bg-banner px-5 py-4 sm:px-7">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/80 text-primary shadow-sm"><Icon name="bookings" className="h-7 w-7" /></span>
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-600">Home <span className="mx-1 text-slate-400">›</span> Bookings</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Bookings</h1>
          <p className="mt-1 text-sm text-slate-700 sm:text-base">View and manage all customer bookings, agreement details and payment status.</p>
        </div>
      </header>

      <section aria-label="Booking summary" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {summary.map((item) => <article key={item.label} className={`flex min-h-[78px] min-w-0 items-center gap-3 rounded-card border p-3 shadow-sm sm:gap-4 sm:p-4 ${summaryTones[item.tone]}`}>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/80"><Icon name={item.icon} className="h-6 w-6" /></span>
          <div className="min-w-0"><h2 className="truncate text-xs font-semibold text-slate-800 sm:text-sm">{item.label}</h2><p className="mt-0.5 text-xl font-extrabold text-slate-950 sm:text-2xl">{item.value}</p></div>
        </article>)}
      </section>

      <section aria-label="Filter bookings" className="grid min-w-0 grid-cols-1 gap-3 rounded-card border border-card-border bg-white p-3 shadow-sm md:grid-cols-2 xl:grid-cols-[minmax(220px,1.5fr)_minmax(140px,0.8fr)_minmax(140px,0.8fr)_minmax(190px,1fr)] sm:p-4">
        <label className="relative block min-w-0"><span className="sr-only">Search by booking number, customer name or plot number</span><svg aria-hidden="true" className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></svg><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search by Booking No., Customer Name or Plot No..." className="min-h-11 w-full min-w-0 rounded-control border border-slate-300 bg-white py-2 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-slate-400" /></label>
        <label className="flex min-w-0 flex-col gap-1 text-xs font-semibold text-slate-700"><span>Project</span><select value={project} onChange={(event) => { setProject(event.target.value); setPage(1); }} className="min-h-10 min-w-0 rounded-control border border-slate-300 bg-white px-3 text-sm font-normal text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-slate-400"><option value="ALL">All Projects</option>{projects.map((name) => <option key={name} value={name}>{name}</option>)}</select></label>
        <label className="flex min-w-0 flex-col gap-1 text-xs font-semibold text-slate-700"><span>Booking Status</span><select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="min-h-10 min-w-0 rounded-control border border-slate-300 bg-white px-3 text-sm font-normal text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-slate-400"><option value="ALL">All Status</option><option value="PENDING">Pending Approval</option><option value="APPROVED">Confirmed</option><option value="REJECTED">Rejected</option><option value="CANCELLED">Cancelled</option><option value="REFUNDED">Refunded</option></select></label>
        <div className="grid min-w-0 grid-cols-2 gap-2"><label className="flex min-w-0 flex-col gap-1 text-xs font-semibold text-slate-700"><span>Registered From</span><input aria-label="Registered from" type="date" value={dateFrom} onChange={(event) => { setDateFrom(event.target.value); setPage(1); }} className="min-h-10 w-full min-w-0 rounded-control border border-slate-300 bg-white px-2 text-xs text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-slate-400" /></label><label className="flex min-w-0 flex-col gap-1 text-xs font-semibold text-slate-700"><span>To</span><input aria-label="Registered to" type="date" value={dateTo} onChange={(event) => { setDateTo(event.target.value); setPage(1); }} className="min-h-10 w-full min-w-0 rounded-control border border-slate-300 bg-white px-2 text-xs text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-slate-400" /></label></div>
      </section>

      <p role="note" className="rounded-control border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">The current bookings list API returns pending records only. Total, confirmed and cancelled counts, agreement values, and payment totals need an all-bookings summary endpoint; those values are intentionally not estimated here.</p>

      <section aria-label="Bookings" className="min-w-0 overflow-hidden rounded-card border border-card-border bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3"><h2 className="text-base font-bold text-slate-950">Bookings</h2><span className="text-xs text-slate-500">{loading ? "Loading…" : `${filtered.length} pending records available`}</span></div>
        {error ? <div role="alert" className="m-4 rounded-control border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"><p className="font-semibold">Unable to load bookings</p><p className="mt-1">{error}</p><button type="button" onClick={() => { setLoading(true); setError(""); getData<BookingRecord[]>("/api/v1/customer-bookings").then(setRecords).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Unable to load bookings.")).finally(() => setLoading(false)); }} className="mt-3 rounded-control border border-rose-300 bg-white px-3 py-1.5 font-semibold">Try again</button></div> : (
          <div className="w-full min-w-0 overflow-x-auto">
            <table className="w-full min-w-[1080px] border-collapse text-left text-xs text-slate-900 sm:text-sm">
              <thead><tr className="bg-[#eaf2ff] text-[11px] font-bold text-slate-950 sm:text-xs">{["#", "Booking No.", "Customer Name", "Project", "Plot No.", "Booking Date", "Agreement Value", "Payment Received", "Due Amount", "Status", "Actions"].map((label) => <th key={label} scope="col" className="px-3 py-3">{label}</th>)}</tr></thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? <tr><td colSpan={11} className="px-4 py-12 text-center text-slate-600">Loading booking records…</td></tr> : pageRows.length === 0 ? <tr><td colSpan={11} className="px-4 py-12 text-center text-slate-600">{search || project !== "ALL" || status !== "ALL" || dateFrom || dateTo ? "No bookings match these filters." : "No pending bookings are available."}</td></tr> : pageRows.map((record, index) => {
                  const customer = objectValue(record.customer_details, ["fullName", "displayName", "name", "customerName"]);
                  const projectName = objectValue(record.booking_details, ["projectName", "project", "project_name"]);
                  const plot = objectValue(record.booking_details, ["plotNumber", "plotNo", "plot_number"]);
                  const badge = statusStyle(record.booking_status);
                  return <tr key={record.id} className="hover:bg-slate-50/80">
                    <td className="whitespace-nowrap px-3 py-3">{(page - 1) * pageSize + index + 1}</td>
                    <td className="whitespace-nowrap px-3 py-3 font-semibold">{record.id}</td>
                    <td className="px-3 py-3"><div className="flex min-w-[130px] items-center gap-2"><span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-800">{customer ? customer.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() : "—"}</span><span className="font-semibold">{customer || "Customer details unavailable"}</span></div></td>
                    <td className="px-3 py-3">{projectName || "—"}</td><td className="whitespace-nowrap px-3 py-3">{plot || "—"}</td>
                    <td className="whitespace-nowrap px-3 py-3">{Number.isFinite(Date.parse(record.created_at)) ? dateFormatter.format(new Date(record.created_at)) : "—"}</td>
                    <td className="whitespace-nowrap px-3 py-3" title="Final agreement value is not included in the booking list response">—</td><td className="whitespace-nowrap px-3 py-3" title="Payment totals are available in booking details">—</td><td className="whitespace-nowrap px-3 py-3" title="Outstanding balance is available in booking details">—</td>
                    <td className="px-3 py-3"><span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${badge.className}`}>{badge.label}</span></td>
                    <td className="px-3 py-3"><button type="button" onClick={() => void viewBooking(record)} aria-label={`View booking ${record.id}`} className="inline-flex h-8 w-9 items-center justify-center rounded border border-blue-200 bg-white text-primary hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-slate-400"><svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" /><circle cx="12" cy="12" r="2.5" /></svg></button></td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
        )}
        {!loading && !error && filtered.length > 0 && <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 text-sm text-slate-700"><p>Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, filtered.length)} of {filtered.length} pending records</p><nav aria-label="Booking pages" className="flex items-center gap-1"><button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1} className="h-9 rounded border border-slate-200 px-3 disabled:opacity-40">‹</button><span aria-current="page" className="rounded bg-primary px-3 py-2 font-semibold text-white">{page} / {pageCount}</span><button type="button" onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={page === pageCount} className="h-9 rounded border border-slate-200 px-3 disabled:opacity-40">›</button></nav></div>}
      </section>

      {selected && <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}><section role="dialog" aria-modal="true" aria-labelledby="booking-detail-title" className="h-full w-full max-w-xl overflow-y-auto bg-white p-5 shadow-2xl sm:p-7">
        <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-wide text-primary">Booking details</p><h2 id="booking-detail-title" className="mt-1 break-all text-xl font-bold text-slate-950">{selected.id}</h2></div><button type="button" onClick={() => setSelected(null)} aria-label="Close booking details" className="rounded p-2 text-slate-600 hover:bg-slate-100"><span aria-hidden="true">✕</span></button></div>
        <dl className="mt-5 rounded-card border border-card-border bg-slate-50 px-4"><DetailRow label="Customer" value={objectValue(selected.customer_details, ["fullName", "displayName", "name", "customerName"]) || "Not provided in the current response"} /><DetailRow label="Project" value={objectValue(selected.booking_details, ["projectName", "project", "project_name"]) || "Not provided in the current response"} /><DetailRow label="Plot" value={objectValue(selected.booking_details, ["plotNumber", "plotNo", "plot_number"]) || "Not provided in the current response"} /><DetailRow label="Booking date" value={Number.isFinite(Date.parse(selected.created_at)) ? dateFormatter.format(new Date(selected.created_at)) : "—"} /><DetailRow label="Status" value={statusStyle(selected.booking_status).label} /><DetailRow label="Booking amount" value={formatRupees(selected.booking_amount)} /></dl>
        <section className="mt-6"><h3 className="font-bold text-slate-950">Agreement & payment summary</h3>{ledgerLoading ? <p className="py-4 text-sm text-slate-600">Loading payment history…</p> : ledgerError ? <p role="alert" className="mt-3 rounded-control border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{ledgerError}</p> : ledger ? <><dl className="mt-3 rounded-card border border-card-border px-4"><DetailRow label="Agreement value" value={ledger.booking.final_agreed_price_paise ? formatRupees(Number(ledger.booking.final_agreed_price_paise) / 100) : "Not set"} /><DetailRow label="Payment received" value={formatRupees(ledger.verifiedCollectedPaise / 100)} /><DetailRow label="Outstanding amount" value={formatRupees(ledger.outstandingPaise / 100)} /></dl><h4 className="mt-5 font-semibold text-slate-900">Payment history</h4>{ledger.payments.length ? <ul className="mt-2 divide-y divide-slate-100">{ledger.payments.map((payment) => <li key={payment.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm"><span>{Number.isFinite(Date.parse(payment.payment_date)) ? dateFormatter.format(new Date(payment.payment_date)) : payment.payment_date} · {payment.payment_method} · {payment.status.replaceAll("_", " ")}</span><strong>{formatRupees(Number(payment.amount_paise) / 100)}</strong></li>)}</ul> : <p className="mt-2 text-sm text-slate-600">No payment records.</p>}</> : null}</section>
        <p className="mt-6 rounded-control bg-slate-50 p-3 text-xs leading-5 text-slate-600">Agreement and payment details are shown only when returned by the existing booking ledger API.</p>
      </section></div>}
    </main>
  );
}
