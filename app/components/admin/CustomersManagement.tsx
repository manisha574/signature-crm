"use client";

import { type FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ApiError, createCustomer, getAccountDetails, getCustomerBookings, getCustomers, setAccountStatus, type AccountDetails, type CustomerBooking, type CustomerSummary } from "../../lib/api";
import { customersToCsv, filterCustomers, paginateCustomers, type CustomerFilters } from "../../lib/customer-table";
import { Icon } from "../icons";

const defaultFilters: CustomerFilters = { search: "", status: "ALL", registeredFrom: "", registeredTo: "" };

export default function CustomersManagement({ canCreate, canSuspend, canViewBookings }: { canCreate: boolean; canSuspend: boolean; canViewBookings: boolean }) {
  const [records, setRecords] = useState<CustomerSummary[]>([]);
  const [bookings, setBookings] = useState<CustomerBooking[]>([]);
  const [bookingError, setBookingError] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [filters, setFilters] = useState<CustomerFilters>(defaultFilters);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [selected, setSelected] = useState<CustomerSummary | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [suspendTarget, setSuspendTarget] = useState<CustomerSummary | null>(null);
  const [menuId, setMenuId] = useState("");
  const [busyId, setBusyId] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    setBookingError("");
    const [customerResult, bookingResult] = await Promise.allSettled([
      getCustomers(),
      canViewBookings ? getCustomerBookings() : Promise.resolve<CustomerBooking[]>([]),
    ]);
    if (customerResult.status === "fulfilled") setRecords(customerResult.value);
    else {
      const cause = customerResult.reason;
      setError(cause instanceof ApiError ? cause.message : "Unable to load customers.");
    }
    if (bookingResult.status === "fulfilled") setBookings(bookingResult.value);
    else if (canViewBookings) {
      const cause = bookingResult.reason;
      setBookingError(cause instanceof ApiError ? cause.message : "Customer booking information could not be loaded.");
    }
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      getCustomers(),
      canViewBookings ? getCustomerBookings() : Promise.resolve<CustomerBooking[]>([]),
    ]).then(([customerResult, bookingResult]) => {
      if (!active) return;
      if (customerResult.status === "fulfilled") setRecords(customerResult.value);
      else {
        const cause = customerResult.reason;
        setError(cause instanceof ApiError ? cause.message : "Unable to load customers.");
      }
      if (bookingResult.status === "fulfilled") setBookings(bookingResult.value);
      else if (canViewBookings) {
        const cause = bookingResult.reason;
        setBookingError(cause instanceof ApiError ? cause.message : "Customer booking information could not be loaded.");
      }
      setLoading(false);
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [canViewBookings]);

  const filtered = useMemo(() => filterCustomers(records, filters), [records, filters]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const visible = paginateCustomers(filtered, safePage, pageSize);
  const activeCount = records.filter((record) => record.account_status === "ACTIVE").length;
  const pendingBookingCount = bookings.length;
  const start = filtered.length ? (safePage - 1) * pageSize + 1 : 0;
  const end = Math.min(safePage * pageSize, filtered.length);

  function bookingFor(customer: CustomerSummary) {
    return bookings.find((booking) => {
      const details = booking.customer_details;
      const fullName = [details.fullName, details.displayName, details.name].find((value) => typeof value === "string");
      const mobile = [details.mobile, details.mobileNumber, details.phone].find((value) => typeof value === "string");
      const nameMatches = typeof fullName === "string" && fullName.trim().toLowerCase() === customer.display_name.trim().toLowerCase();
      const mobileMatches = typeof mobile === "string" && Boolean(customer.mobile) &&
        mobile.replace(/\D/g, "") === customer.mobile?.replace(/\D/g, "");
      return nameMatches || mobileMatches;
    });
  }

  function reset() {
    setFilters(defaultFilters);
    setPage(1);
  }

  function exportCsv() {
    const blob = new Blob([customersToCsv(filtered)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "customers.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  async function suspendCustomer() {
    if (!suspendTarget) return;
    setBusyId(suspendTarget.id);
    setError("");
    setNotice("");
    try {
      await setAccountStatus(suspendTarget.id, "SUSPENDED");
      setNotice(`${suspendTarget.display_name} was suspended.`);
      setSuspendTarget(null);
      await load();
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "Unable to suspend customer.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-4">
      <nav aria-label="Breadcrumb" className="text-sm text-slate-600">
        <ol className="flex flex-wrap gap-2"><li><Link href="/" className="font-medium text-primary">Dashboard</Link></li><li>/</li><li>Customers</li><li>/</li><li className="font-semibold text-slate-800">Manage Customers</li></ol>
      </nav>
      <header className="flex min-h-24 flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-[linear-gradient(100deg,#eef6ff,#dcecff)] px-5 py-4">
        <div className="flex min-w-0 items-center gap-3"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-white text-primary"><Icon name="customers" className="h-7 w-7" /></span><div><h1 className="text-2xl font-bold text-slate-950">Customers</h1><p className="mt-1 text-sm text-slate-700">Manage all customers, their details, bookings and status.</p></div></div>
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled title="No customer import endpoint is available" className="h-10 rounded-lg border border-primary px-4 text-sm font-semibold text-primary disabled:cursor-not-allowed disabled:opacity-50">Import</button>
          <button type="button" onClick={exportCsv} disabled={loading || !filtered.length} className="h-10 rounded-lg border border-primary px-4 text-sm font-semibold text-primary disabled:opacity-50">Export</button>
          {canCreate && <button type="button" onClick={() => setAddOpen(true)} className="h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-white">+ Add Customer</button>}
        </div>
      </header>

      {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
      {bookingError && <p role="alert" className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">{bookingError}</p>}
      {notice && <p role="status" className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">{notice}</p>}

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SummaryCard label="Total Customers" value={String(records.length)} note={records.length === 100 ? "API result is capped at 100" : "Loaded from API"} />
        <SummaryCard label="Active Customers" value={String(activeCount)} note="Confirmed account status" />
        <SummaryCard label="With Booking" value={canViewBookings ? String(pendingBookingCount) : "Unavailable"} note={canViewBookings ? "Pending customer booking rows" : "Booking view permission unavailable"} amber />
        <SummaryCard label="Prospects" value="Unavailable" note="Customer type not in customer API" amber />
      </section>

      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="grid gap-3 border-b border-slate-200 p-4 lg:grid-cols-[minmax(220px,1.7fr)_145px_145px_145px_200px_auto]">
          <label className="relative"><span className="sr-only">Search customers</span><span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">⌕</span><input value={filters.search} onChange={(event) => { setFilters((current) => ({ ...current, search: event.target.value })); setPage(1); }} placeholder="Search Name, Mobile, Customer ID..." className="h-10 w-full rounded-lg border border-slate-300 pl-9 pr-3 text-sm" /></label>
          <select disabled title="Project data is not returned by the customer API" aria-label="Project filter" className="h-10 rounded-lg border border-slate-300 px-3 text-sm disabled:bg-slate-50"><option>All Projects</option></select>
          <select disabled title="Customer type is not returned by the customer API" aria-label="Customer type filter" className="h-10 rounded-lg border border-slate-300 px-3 text-sm disabled:bg-slate-50"><option>All Types</option></select>
          <select value={filters.status} onChange={(event) => { setFilters((current) => ({ ...current, status: event.target.value })); setPage(1); }} aria-label="Status filter" className="h-10 rounded-lg border border-slate-300 px-3 text-sm"><option value="ALL">All Status</option>{["ACTIVE", "INVITED", "SUSPENDED", "RESTRICTED", "BLOCKED"].map((status) => <option key={status}>{status}</option>)}</select>
          <div className="grid grid-cols-2 gap-2"><label className="sr-only" htmlFor="registered-from">Registered from</label><input id="registered-from" type="date" value={filters.registeredFrom} onChange={(event) => { setFilters((current) => ({ ...current, registeredFrom: event.target.value })); setPage(1); }} aria-label="Registered from" className="h-10 min-w-0 rounded-lg border border-slate-300 px-2 text-xs" /><label className="sr-only" htmlFor="registered-to">Registered to</label><input id="registered-to" type="date" value={filters.registeredTo} onChange={(event) => { setFilters((current) => ({ ...current, registeredTo: event.target.value })); setPage(1); }} aria-label="Registered to" className="h-10 min-w-0 rounded-lg border border-slate-300 px-2 text-xs" /></div>
          <button type="button" onClick={reset} className="h-10 rounded-lg border border-blue-200 px-3 text-sm font-semibold text-primary">Reset</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left text-sm"><thead className="bg-[#eaf2ff] text-xs font-bold text-slate-800"><tr>{["#", "Customer ID", "Customer Name", "Mobile Number", "Email", "Project / Plot", "Booking Status", "Registered On", "Actions"].map((head) => <th key={head} scope="col" className="px-3 py-3">{head}</th>)}</tr></thead><tbody>
            {loading ? <tr><td colSpan={9} className="px-4 py-16 text-center text-slate-500">Loading customers…</td></tr> : visible.map((customer, index) => {
              const booking = bookingFor(customer);
              const bookingDetails = booking?.booking_details;
              const project = bookingDetails ? [bookingDetails.projectName, bookingDetails.project, bookingDetails.project_name].find((value) => typeof value === "string") : undefined;
              const plot = bookingDetails ? [bookingDetails.plotNumber, bookingDetails.plotNo, bookingDetails.plot_number].find((value) => typeof value === "string") : undefined;
              return <tr key={customer.id} className="border-t border-slate-100 hover:bg-blue-50/40"><td className="px-3 py-3">{(safePage - 1) * pageSize + index + 1}</td><td className="px-3 py-3 font-semibold">{customer.sg_id ?? "—"}</td><td className="px-3 py-3"><div className="flex items-center gap-2"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-blue-100 text-xs font-bold text-blue-800">{initials(customer.display_name)}</span><span className="font-semibold">{customer.display_name}</span></div></td><td className="px-3 py-3 text-primary">{customer.mobile ?? "—"}</td><td className="px-3 py-3 text-slate-500">Unavailable</td><td className="px-3 py-3 text-slate-700">{project || plot ? [project, plot].filter(Boolean).join(" / ") : "Unavailable"}</td><td className="px-3 py-3">{booking ? <span className="rounded-full bg-amber-100 px-2 py-1 text-xs font-bold text-amber-800">{booking.booking_status}</span> : <span className="text-slate-500">Unavailable</span>}</td><td className="px-3 py-3">{dateLabel(customer.created_at)}</td><td className="relative px-3 py-3"><div className="flex items-center gap-1"><button type="button" onClick={() => setSelected(customer)} aria-label={`View ${customer.display_name}`} className="grid h-9 w-9 place-items-center rounded-lg border border-blue-100 text-primary">◉</button><button type="button" disabled title="No customer update endpoint is available" aria-label={`Edit ${customer.display_name}`} className="grid h-9 w-9 place-items-center rounded-lg border border-blue-100 text-primary disabled:opacity-40">✎</button><button type="button" onClick={() => setMenuId(menuId === customer.id ? "" : customer.id)} aria-label={`More actions for ${customer.display_name}`} aria-expanded={menuId === customer.id} className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200">•••</button></div>{menuId === customer.id && <div className="absolute right-3 top-12 z-20 w-44 rounded-lg border border-slate-200 bg-white p-1 shadow-lg"><button type="button" onClick={() => { setSelected(customer); setMenuId(""); }} className="w-full rounded px-3 py-2 text-left text-sm hover:bg-slate-50">View details</button><button type="button" disabled className="w-full rounded px-3 py-2 text-left text-sm text-slate-400 disabled:cursor-not-allowed">Edit unavailable</button>{canSuspend && <button type="button" onClick={() => { setSuspendTarget(customer); setMenuId(""); }} disabled={customer.account_status === "SUSPENDED"} className="w-full rounded px-3 py-2 text-left text-sm text-rose-700 hover:bg-rose-50 disabled:opacity-40">Suspend account</button>}</div>}</td></tr>;
            })}
            {!loading && visible.length === 0 && <tr><td colSpan={9} className="px-4 py-16 text-center text-slate-500">No customers match the current filters.</td></tr>}
          </tbody></table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 text-sm text-slate-600">
          <div className="flex items-center gap-2"><span>Rows per page</span><select value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }} className="h-9 rounded-lg border border-slate-300 px-2">{[8, 16, 24, 50].map((size) => <option key={size}>{size}</option>)}</select></div>
          <span>Showing {start}-{end} of {filtered.length}{records.length === 100 ? " loaded records" : " records"}</span>
          <nav aria-label="Customer pagination" className="flex items-center gap-1"><button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={safePage === 1} className="h-9 rounded-lg border border-slate-300 px-3 disabled:opacity-40">‹</button>{Array.from({ length: pageCount }, (_, index) => index + 1).filter((number) => number === 1 || number === pageCount || Math.abs(number - safePage) <= 1).map((number) => <button key={number} type="button" onClick={() => setPage(number)} aria-current={number === safePage ? "page" : undefined} className={`h-9 min-w-9 rounded-lg border px-2 ${number === safePage ? "border-primary bg-primary text-white" : "border-slate-300"}`}>{number}</button>)}<button type="button" onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={safePage === pageCount} className="h-9 rounded-lg border border-slate-300 px-3 disabled:opacity-40">›</button></nav>
        </div>
      </section>

      {selected && <CustomerDrawer customer={selected} bookings={bookings} onClose={() => setSelected(null)} />}
      {addOpen && <AddCustomerModal onClose={() => setAddOpen(false)} onCreated={async () => { setAddOpen(false); setNotice("Customer created successfully."); await load(); }} />}
      {suspendTarget && <ConfirmSuspend customer={suspendTarget} busy={busyId === suspendTarget.id} onCancel={() => setSuspendTarget(null)} onConfirm={() => void suspendCustomer()} />}
    </div>
  );
}

function SummaryCard({ label, value, note, amber = false }: { label: string; value: string; note: string; amber?: boolean }) {
  return <article className="flex min-h-24 items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${amber ? "bg-amber-50 text-amber-700" : "bg-blue-50 text-primary"}`}><Icon name="customers" className="h-6 w-6" /></span><div className="min-w-0"><p className="text-xs font-semibold text-slate-500">{label}</p><p className="mt-1 text-xl font-bold text-slate-950">{value}</p><p className="mt-1 truncate text-[10px] text-slate-500" title={note}>{note}</p></div></article>;
}

function CustomerDrawer({ customer, bookings, onClose }: { customer: CustomerSummary; bookings: CustomerBooking[]; onClose: () => void }) {
  const [details, setDetails] = useState<AccountDetails | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(true);
  const [detailsError, setDetailsError] = useState("");

  useEffect(() => {
    let active = true;
    getAccountDetails(customer.id).then((row) => { if (active) setDetails(row); }).catch((cause) => {
      if (active) setDetailsError(cause instanceof ApiError ? cause.message : "Unable to load customer details.");
    }).finally(() => { if (active) setDetailsLoading(false); });
    return () => { active = false; };
  }, [customer.id]);

  const booking = bookings.find((item) => {
    const detailsRecord = item.customer_details;
    const fullName = [detailsRecord.fullName, detailsRecord.displayName, detailsRecord.name].find((value) => typeof value === "string");
    const mobile = [detailsRecord.mobile, detailsRecord.mobileNumber, detailsRecord.phone].find((value) => typeof value === "string");
    const nameMatches = typeof fullName === "string" && fullName.trim().toLowerCase() === customer.display_name.trim().toLowerCase();
    const mobileMatches = typeof mobile === "string" && Boolean(customer.mobile) &&
      mobile.replace(/\D/g, "") === customer.mobile?.replace(/\D/g, "");
    return nameMatches || mobileMatches;
  });
  const bookingDetails = booking?.booking_details;
  const project = bookingDetails ? [bookingDetails.projectName, bookingDetails.project, bookingDetails.project_name].find((value) => typeof value === "string") : undefined;
  const plot = bookingDetails ? [bookingDetails.plotNumber, bookingDetails.plotNo, bookingDetails.plot_number].find((value) => typeof value === "string") : undefined;

  return <div className="fixed inset-0 z-[70] flex justify-end bg-slate-950/35" role="dialog" aria-modal="true" aria-labelledby="customer-details-title"><button type="button" aria-label="Close customer details" onClick={onClose} className="absolute inset-0 cursor-default" /><aside className="relative z-10 h-full w-full max-w-md overflow-y-auto bg-white p-5 shadow-2xl"><div className="flex items-center justify-between border-b border-slate-200 pb-4"><div><h2 id="customer-details-title" className="text-lg font-bold">Customer Details</h2><p className="text-xs text-slate-500">{customer.sg_id ?? "Customer ID unavailable"}</p></div><button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-lg" aria-label="Close">×</button></div>{detailsLoading && <p className="mt-4 text-sm text-slate-500">Loading account details…</p>}<div className="mt-5 flex items-center gap-3"><span className="grid h-14 w-14 place-items-center rounded-full bg-blue-100 text-lg font-bold text-blue-800">{initials(details?.display_name ?? customer.display_name)}</span><div><p className="font-bold">{details?.display_name ?? customer.display_name}</p><p className="text-sm text-slate-500">{details?.mobile ?? customer.mobile ?? "Mobile unavailable"}</p></div></div>{detailsError && <p role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{detailsError}</p>}<dl className="mt-5 divide-y divide-slate-100 rounded-lg border border-slate-200 px-4 text-sm">{[["Customer ID", details?.sg_id ?? customer.sg_id ?? "—"], ["Status", details?.account_status ?? customer.account_status], ["Registered", dateLabel(details?.created_at ?? customer.created_at)], ["Email", "Unavailable in account API"], ["Customer type", "Unavailable in account API"], ["Project / Plot", project || plot ? [project, plot].filter(Boolean).join(" / ") : "Unavailable"], ["Booking information", booking ? `${booking.booking_status} · ${booking.payment_status}` : "Unavailable"], ["Address", "Unavailable in account API"]].map(([label, value]) => <div key={label} className="flex justify-between gap-4 py-3"><dt className="text-slate-500">{label}</dt><dd className="text-right font-semibold text-slate-900">{value}</dd></div>)}</dl></aside></div>;
}

function AddCustomerModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => Promise<void> }) {
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!displayName.trim() || !email.trim() || mobile.trim().length < 7) { setError("Name, valid email, and mobile number are required."); return; }
    if (password && password.length < 8) { setError("Password must be at least 8 characters."); return; }
    setBusy(true);
    try {
      await createCustomer({ displayName: displayName.trim(), email: email.trim(), mobile: mobile.trim(), ...(password ? { password } : {}) });
      await onCreated();
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "Unable to create customer.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="fixed inset-0 z-[70] grid place-items-center bg-slate-950/45 p-3" role="dialog" aria-modal="true" aria-labelledby="add-customer-title"><form onSubmit={handleSubmit} className="w-full max-w-lg rounded-xl bg-white shadow-2xl"><div className="flex items-center justify-between border-b border-slate-200 px-5 py-4"><div><h2 id="add-customer-title" className="text-lg font-bold">Add Customer</h2><p className="text-xs text-slate-500">Uses the existing customer creation API.</p></div><button type="button" onClick={onClose} className="h-9 w-9 rounded-lg text-xl text-slate-500" aria-label="Close">×</button></div><div className="grid gap-4 p-5">{error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}<label className="text-xs font-semibold text-slate-700">Full Name<input required value={displayName} onChange={(event) => setDisplayName(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm" /></label><label className="text-xs font-semibold text-slate-700">Email<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm" /></label><label className="text-xs font-semibold text-slate-700">Mobile Number<input required minLength={7} maxLength={30} value={mobile} onChange={(event) => setMobile(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm" /></label><label className="text-xs font-semibold text-slate-700">Password (optional)<input type="password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm" /><span className="mt-1 block font-normal text-slate-500">Leave blank to create an invited customer.</span></label></div><div className="flex justify-end gap-3 border-t border-slate-200 px-5 py-4"><button type="button" onClick={onClose} className="h-10 rounded-lg border border-slate-300 px-4 text-sm font-semibold">Cancel</button><button type="submit" disabled={busy} className="h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Creating…" : "Add Customer"}</button></div></form></div>;
}

function ConfirmSuspend({ customer, busy, onCancel, onConfirm }: { customer: CustomerSummary; busy: boolean; onCancel: () => void; onConfirm: () => void }) {
  return <div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950/45 p-3" role="dialog" aria-modal="true" aria-labelledby="suspend-title"><div className="w-full max-w-md rounded-xl bg-white p-5 shadow-2xl"><h2 id="suspend-title" className="text-lg font-bold">Suspend customer account?</h2><p className="mt-2 text-sm text-slate-600">This changes the account status for {customer.display_name}. The action cannot be confirmed until the server accepts it.</p><div className="mt-5 flex justify-end gap-3"><button type="button" onClick={onCancel} className="h-10 rounded-lg border border-slate-300 px-4 text-sm font-semibold">Cancel</button><button type="button" onClick={onConfirm} disabled={busy} className="h-10 rounded-lg bg-rose-700 px-4 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Suspending…" : "Suspend"}</button></div></div></div>;
}

function initials(name: string) {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "—";
}

function dateLabel(value: string) {
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" }).format(date) : "—";
}
