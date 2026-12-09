import { STATUS_LABELS, type StatusLabel } from "../lib/mock-data";

const statusClasses: Record<StatusLabel, string> = {
  Pending: "bg-amber-100 text-amber-700",
  Confirmed: "bg-green-100 text-green-700",
  Payment: "bg-amber-100 text-amber-700",
  Upcoming: "bg-blue-100 text-blue-700",
  Active: "bg-green-100 text-green-700",
  Approved: "bg-green-100 text-green-700",
  Rejected: "bg-red-100 text-red-700",
  Cancelled: "bg-slate-100 text-slate-700",
  Received: "bg-blue-100 text-blue-700",
  "Pending Approval": "bg-amber-100 text-amber-700",
};

export default function StatusPill({ status }: { status: StatusLabel }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${statusClasses[status]}`}>{STATUS_LABELS[status]}</span>;
}
