import type { CustomerDashboardData } from "../lib/dashboards/types";
import { formatCurrency } from "../lib/mock-data";
import DataTable, { type DataTableColumn } from "./DataTable";
import DonutProgress from "./DonutProgress";
import SectionCard from "./SectionCard";
import StatusPill from "./StatusPill";
import { Icon } from "./icons";

const toneClasses = {
  blue: { tile: "border-blue-200 bg-[#e8f1ff]", icon: "text-blue-700" },
  purple: { tile: "border-purple-200 bg-[#f1eaff]", icon: "text-purple-700" },
  green: { tile: "border-green-200 bg-[#e7f8ee]", icon: "text-green-700" },
  amber: { tile: "border-amber-200 bg-[#fff6df]", icon: "text-amber-700" },
} as const;

type ScheduleRow = CustomerDashboardData["schedule"][number];

const scheduleColumns: DataTableColumn<ScheduleRow>[] = [
  { key: "number", label: "#", className: "w-12", render: (row) => row.number },
  { key: "dueDate", label: "Due Date", render: (row) => row.dueDate },
  { key: "amount", label: "Amount", className: "whitespace-nowrap", render: (row) => formatCurrency(row.amount) },
  { key: "status", label: "Status", render: (row) => <StatusPill status={row.status} /> },
];

export default function CustomerDashboardSections({ data }: { data: CustomerDashboardData }) {
  const paidPercentage = data.payment.totalAmount > 0
    ? Math.min(100, Math.round((data.payment.paidAmount / data.payment.totalAmount) * 100))
    : 0;

  const bookingDetails = [
    { label: "Booking ID", value: data.booking.id },
    { label: "Project", value: data.booking.project },
    { label: "Plot No.", value: data.booking.plotNumber },
    { label: "Plot Size", value: data.booking.plotSize },
    { label: "Booking Date", value: data.booking.bookingDate },
    { label: "Total Amount", value: formatCurrency(data.booking.totalAmount) },
  ];

  return (
    <div className="space-y-5">
      <div className="grid min-w-0 grid-cols-1 items-stretch gap-5 xl:grid-cols-[1fr_1.1fr_0.9fr]">
        <div id="my-bookings" className="min-w-0">
          <SectionCard title="Booking Details" icon="reports">
            <dl className="divide-y divide-slate-100">
              {bookingDetails.map((detail) => (
                <div key={detail.label} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3 py-1.5 text-[15px] first:pt-0 last:pb-0">
                  <dt className="font-semibold text-slate-900">{detail.label}</dt>
                  <dd className="min-w-0 text-slate-800">{detail.value}</dd>
                </div>
              ))}
              <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3 py-1.5 text-[15px] last:pb-0">
                <dt className="font-semibold text-slate-900">Status</dt>
                <dd><StatusPill status={data.booking.status} /></dd>
              </div>
            </dl>
          </SectionCard>
        </div>

        <div id="my-payments" className="min-w-0">
          <SectionCard title="Payment Progress" icon="reports">
            <div className="grid min-w-0 grid-cols-1 items-center gap-4 sm:grid-cols-[minmax(130px,0.9fr)_1.1fr]">
              <div className="flex justify-center"><DonutProgress value={paidPercentage} label="Payment progress" /></div>
              <dl className="divide-y divide-slate-100">
                <div className="flex justify-between gap-2 py-3 text-sm first:pt-0"><dt>Total Amount</dt><dd className="whitespace-nowrap font-semibold">{formatCurrency(data.payment.totalAmount)}</dd></div>
                <div className="flex justify-between gap-2 py-3 text-sm"><dt>Paid Amount</dt><dd className="whitespace-nowrap font-semibold">{formatCurrency(data.payment.paidAmount)}</dd></div>
                <div className="flex justify-between gap-2 py-3 text-sm last:pb-0"><dt>Balance Amount</dt><dd className="whitespace-nowrap font-semibold">{formatCurrency(data.payment.balanceAmount)}</dd></div>
              </dl>
            </div>
          </SectionCard>
        </div>

        <SectionCard title="Quick Actions" icon="lightning">
          <div className="grid grid-cols-2 gap-3">
            {data.actions.map((action) => (
              <a key={action.label} href={action.href} className={`flex min-h-[92px] flex-col items-center justify-center gap-1.5 rounded-control border px-2 py-3 text-center text-sm font-medium leading-5 text-slate-900 transition-colors hover:brightness-[0.98] focus-visible:outline-offset-2 sm:min-h-[100px] sm:text-[15px] ${toneClasses[action.tone].tile}`}>
                <Icon name={action.icon} className={`h-7 w-7 ${toneClasses[action.tone].icon}`} />
                <span>{action.label}</span>
              </a>
            ))}
          </div>
        </SectionCard>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-[1.2fr_1fr]">
        <div id="my-emi" className="min-w-0">
          <SectionCard title="Payment Schedule (EMI)" icon="bookings" action={<a href="#my-emi" className="shrink-0 text-sm font-semibold text-primary hover:text-blue-700 focus-visible:outline-offset-2">View All <span aria-hidden="true">→</span></a>}>
            <DataTable rows={data.schedule} columns={scheduleColumns} rowKey={(row) => String(row.number)} emptyLabel="No upcoming payments" minWidth="460px" />
          </SectionCard>
        </div>

        <SectionCard title="Project Information" icon="project">
          <div className="grid min-w-0 grid-cols-1 items-center gap-4 rounded-control border border-card-border p-3 sm:grid-cols-[minmax(150px,0.95fr)_1.05fr] sm:p-4">
            {data.project.imageSrc ? (
              // A project image can be supplied by the role config when an approved asset is available.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={data.project.imageSrc} alt={data.project.imageAlt ?? data.project.name} className="h-36 w-full rounded-control object-cover sm:h-32" />
            ) : (
              <div role="img" aria-label={`${data.project.name} project image placeholder`} className="flex h-36 items-center justify-center rounded-control bg-gradient-to-br from-slate-100 to-blue-100 text-blue-700 sm:h-32">
                <Icon name="building" className="h-14 w-14" />
              </div>
            )}
            <div className="min-w-0">
              <h3 className="text-2xl font-bold tracking-tight text-slate-950">{data.project.name}</h3>
              <p className="mt-3 flex items-center gap-2 text-[15px] text-slate-800"><Icon name="building" className="h-5 w-5 shrink-0 text-slate-600" />{data.project.location}</p>
              <p className="mt-2 flex items-center gap-2 text-[15px] text-slate-800"><Icon name="project" className="h-5 w-5 shrink-0 text-green-700" />{data.project.type}</p>
            </div>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
