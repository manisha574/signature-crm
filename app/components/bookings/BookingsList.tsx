"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { serializeMoneyPaise } from "@/src/lib/financial/money";
import DataTable, { type DataTableColumn } from "../DataTable";
import SectionCard from "../SectionCard";
import StatCard from "../StatCard";
import StatusPill from "../StatusPill";
import { Icon } from "../icons";
import { BOOKING_STATUS, BOOKING_STATUS_LABELS, BOOKING_STATUSES, TOTAL_BOOKING_VALUE_STATUSES, type BookingStatus } from "../../lib/bookings/constants";
import { bookingProjects, bookingRows, type BookingListRow } from "../../lib/bookings/mock-data";
import type { DashboardStat } from "../../lib/mock-data";

const inrFormatter = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

function formatPaise(amount: bigint) {
  const [rupees, paise] = serializeMoneyPaise(amount).split(".");
  const formattedRupees = inrFormatter.format(Number(rupees));
  return `₹ ${formattedRupees}${paise === "00" ? "" : `.${paise}`}`;
}

function ActionIcon({ kind }: { kind: "view" | "edit" | "document" }) {
  const props = {
    className: "h-5 w-5",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  if (kind === "view") return <svg {...props}><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" /><circle cx="12" cy="12" r="2.5" /></svg>;
  if (kind === "edit") return <svg {...props}><path d="m14 5 5 5M4 20l4.2-.8L19 8.4 15.6 5 4.8 15.8 4 20Z" /></svg>;
  return <svg {...props}><path d="M7 3.5h7l4 4V20a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z" /><path d="M14 3.5v4h4M9 12h6M9 16h6" /></svg>;
}

export default function BookingsList() {
  const [search, setSearch] = useState("");
  const [project, setProject] = useState("ALL");
  const [status, setStatus] = useState<"ALL" | BookingStatus>("ALL");
  const [showMoreFilters, setShowMoreFilters] = useState(false);

  const filteredRows = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("en-IN");
    return bookingRows.filter((row) => {
      const matchesSearch = !query || [row.bookingId, row.customerName, row.plotNumber]
        .some((value) => value.toLocaleLowerCase("en-IN").includes(query));
      return matchesSearch && (project === "ALL" || row.project === project) && (status === "ALL" || row.status === status);
    });
  }, [project, search, status]);

  const totalValue = filteredRows.reduce((total, row) =>
    TOTAL_BOOKING_VALUE_STATUSES.includes(row.status) ? total + row.totalValue : total, BigInt(0));

  const stats: DashboardStat[] = [
    { label: "Total Bookings", value: filteredRows.length, icon: "bookings", tone: "booking" },
    { label: "Pending", value: filteredRows.filter((row) => row.status === BOOKING_STATUS.PENDING).length, icon: "hourglass", tone: "amber" },
    { label: "Confirmed", value: filteredRows.filter((row) => row.status === BOOKING_STATUS.CONFIRMED).length, icon: "check", tone: "customer" },
    { label: "Total Booking Value", value: formatPaise(totalValue), icon: "sales", tone: "investor" },
  ];

  const columns: DataTableColumn<BookingListRow>[] = [
    { key: "number", label: "#", className: "whitespace-nowrap", render: (row) => filteredRows.indexOf(row) + 1 },
    { key: "bookingId", label: "Booking ID", className: "whitespace-nowrap", render: (row) => row.bookingId },
    { key: "customer", label: "Customer Name", className: "whitespace-nowrap", render: (row) => row.customerName },
    { key: "project", label: "Project", className: "whitespace-nowrap", render: (row) => row.project },
    { key: "plot", label: "Plot No.", className: "whitespace-nowrap", render: (row) => row.plotNumber },
    { key: "plotType", label: "Plot Type", className: "whitespace-nowrap", render: (row) => row.plotType },
    { key: "bookingAmount", label: "Booking Amount", className: "whitespace-nowrap", render: (row) => formatPaise(row.bookingAmount) },
    { key: "totalValue", label: "Total Value", className: "whitespace-nowrap", render: (row) => formatPaise(row.totalValue) },
    { key: "status", label: "Status", render: (row) => <StatusPill status={BOOKING_STATUS_LABELS[row.status]} /> },
    {
      key: "actions",
      label: "Action",
      className: "whitespace-nowrap",
      render: (row) => <div className="flex items-center gap-2">
        <button type="button" aria-label={`View booking ${row.bookingId}`} className="rounded p-1.5 text-slate-800 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"><ActionIcon kind="view" /></button>
        <button type="button" aria-label={`Edit booking ${row.bookingId}`} className="rounded p-1.5 text-slate-800 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"><ActionIcon kind="edit" /></button>
        <button type="button" aria-label={`View documents for booking ${row.bookingId}`} className="rounded p-1.5 text-slate-800 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"><ActionIcon kind="document" /></button>
      </div>,
    },
  ];

  return (
    <div className="mx-auto max-w-[1500px] space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-card bg-banner p-5 sm:p-6">
        <div className="flex min-w-0 items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-booking-tint text-booking-icon"><Icon name="bookings" className="h-8 w-8" /></span>
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Bookings</h1>
            <p className="mt-1 text-sm text-slate-700 sm:text-base">Manage plot bookings, track status and payment progress</p>
          </div>
        </div>
        <Link href="#add-booking" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-control bg-primary px-5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"><span aria-hidden="true" className="text-xl leading-none">+</span> Add Booking</Link>
      </header>

      <p className="inline-flex rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">Sample data</p>

      <section aria-label="Booking summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => <StatCard key={stat.label} stat={stat} compact />)}
      </section>

      <SectionCard title="Booking Filters" icon="list">
        <div className="grid min-w-0 grid-cols-1 items-end gap-3 lg:grid-cols-[minmax(240px,1.4fr)_minmax(180px,1fr)_minmax(180px,1fr)_auto]">
          <label className="block min-w-0 text-sm font-medium text-slate-700">
            <span className="sr-only">Search by Booking ID, customer name or plot number</span>
            <span className="relative block">
              <svg aria-hidden="true" className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></svg>
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by Booking ID / Customer / Plot No." className="min-h-11 w-full min-w-0 rounded-control border border-slate-300 bg-white py-2 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary" />
            </span>
          </label>
          <label className="flex min-w-0 items-center gap-2 text-sm font-medium text-slate-700"><span>Project:</span><select value={project} onChange={(event) => setProject(event.target.value)} className="min-h-11 min-w-0 flex-1 rounded-control border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"><option value="ALL">All Projects</option>{bookingProjects.map((name) => <option key={name} value={name}>{name}</option>)}</select></label>
          <label className="flex min-w-0 items-center gap-2 text-sm font-medium text-slate-700"><span>Status:</span><select value={status} onChange={(event) => setStatus(event.target.value as "ALL" | BookingStatus)} className="min-h-11 min-w-0 flex-1 rounded-control border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"><option value="ALL">All Status</option>{BOOKING_STATUSES.map((value) => <option key={value} value={value}>{BOOKING_STATUS_LABELS[value]}</option>)}</select></label>
          <button type="button" aria-expanded={showMoreFilters} onClick={() => setShowMoreFilters((open) => !open)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-booking-tint px-4 text-sm font-semibold text-primary hover:bg-blue-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"><svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 5h16l-6 7v6l-4 2v-8L4 5Z" /></svg>More Filters</button>
        </div>
        {showMoreFilters && <p className="mt-3 rounded-control bg-slate-50 px-3 py-2 text-sm text-slate-600">Additional booking filters will be available here.</p>}
      </SectionCard>

      <SectionCard title="Booking List" icon="bookings">
        <DataTable rows={filteredRows} columns={columns} rowKey={(row) => row.bookingId} emptyLabel="No bookings found" minWidth="1120px" />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm text-slate-700">
          <p>{filteredRows.length ? `Showing 1 - ${filteredRows.length} of ${filteredRows.length}` : "Showing 0 of 0"}</p>
          <nav aria-label="Booking list pages" className="flex items-center gap-2">
            <button type="button" aria-label="Previous page" disabled className="flex h-10 w-10 items-center justify-center rounded-control text-slate-500 disabled:opacity-50"><svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m15 18-6-6 6-6" /></svg></button>
            <button type="button" aria-current="page" className="h-10 min-w-10 rounded-control bg-primary px-3 font-semibold text-white">1</button>
            <button type="button" aria-label="Next page" disabled className="flex h-10 w-10 items-center justify-center rounded-control text-slate-500 disabled:opacity-50"><svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m9 18 6-6-6-6" /></svg></button>
          </nav>
        </div>
      </SectionCard>
    </div>
  );
}
