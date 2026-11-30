import type { DashboardStat } from "../lib/mock-data";
import { formatCurrency } from "../lib/mock-data";
import { Icon } from "./icons";

const toneClasses = {
  customer: "bg-customer-tint text-customer-icon",
  investor: "bg-investor-tint text-investor-icon",
  booking: "bg-booking-tint text-booking-icon",
  sales: "bg-sales-tint text-sales-icon",
  associate: "bg-booking-tint text-booking-icon",
  team: "bg-customer-tint text-customer-icon",
  project: "bg-investor-tint text-investor-icon",
  commission: "bg-rose-50 text-rose-600",
} as const;

export default function StatCard({ stat, compact = false }: { stat: DashboardStat; compact?: boolean }) {
  const value = stat.formatAsCurrency && typeof stat.value === "number" ? formatCurrency(stat.value) : stat.value;
  const cardClass = compact
    ? "flex min-h-28 min-w-0 items-center gap-3 rounded-card border border-card-border bg-white p-3 shadow-[0_1px_3px_rgba(15,23,42,0.09)] sm:p-4"
    : "flex min-h-28 min-w-0 items-center gap-4 rounded-card border border-card-border bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.09)] sm:gap-5 sm:p-5";

  return (
    <article className={cardClass}>
      <span className={`flex shrink-0 items-center justify-center rounded-full ${compact ? "h-12 w-12" : "h-16 w-16"} ${toneClasses[stat.tone]}`}>
        <Icon name={stat.icon} className={compact ? "h-6 w-6" : "h-8 w-8"} />
      </span>
      <div className="min-w-0">
        <h3 className={`truncate font-medium leading-5 text-slate-900 ${compact ? "text-sm" : "text-[15px] sm:text-base"}`}>{stat.label}</h3>
        <p className={`mt-1 whitespace-nowrap font-extrabold tracking-tight text-slate-950 ${compact ? "text-[17px] leading-6 sm:text-lg" : "text-[28px] leading-8 sm:text-[32px]"}`}>{value}</p>
      </div>
    </article>
  );
}
