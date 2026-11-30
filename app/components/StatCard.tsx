import type { DashboardStat } from "../lib/mock-data";
import { Icon } from "./icons";

const toneClasses = {
  customer: "bg-customer-tint text-customer-icon",
  investor: "bg-investor-tint text-investor-icon",
  booking: "bg-booking-tint text-booking-icon",
  sales: "bg-sales-tint text-sales-icon",
} as const;

export default function StatCard({ stat }: { stat: DashboardStat }) {
  return (
    <article className="flex min-h-28 min-w-0 items-center gap-4 rounded-card border border-card-border bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.09)] sm:gap-5 sm:p-5">
      <span className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full ${toneClasses[stat.tone]}`}>
        <Icon name={stat.icon} className="h-8 w-8" />
      </span>
      <div className="min-w-0">
        <h3 className="truncate text-[15px] font-medium leading-5 text-slate-900 sm:text-base">{stat.label}</h3>
        <p className="mt-1 text-[28px] font-extrabold leading-8 tracking-tight text-slate-950 sm:text-[32px]">{stat.value}</p>
      </div>
    </article>
  );
}
