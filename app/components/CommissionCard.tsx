import { dashboardCopy, type CommissionSummary } from "../lib/mock-data";
import { Icon } from "./icons";

type CommissionCardProps = {
  commission: CommissionSummary;
  copy: typeof dashboardCopy.commission;
};

const amountFormatter = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

export default function CommissionCard({ commission, copy }: CommissionCardProps) {
  // Only Approved payments count toward commission, per the spec.
  const approvedTotal = commission.approvedTotal;

  return (
    <section aria-labelledby="commission-card-title" className="rounded-card border border-card-border bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.09)] sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 id="commission-card-title" className="flex items-center gap-3 text-xl font-bold tracking-tight text-slate-950">
          <Icon name="coins" className="h-6 w-6 shrink-0 text-slate-800" />
          {copy.title}
        </h2>
        <a href={copy.viewDetailsHref} className="shrink-0 text-sm font-semibold text-primary hover:text-blue-700 focus-visible:outline-offset-2">{copy.viewDetails}</a>
      </div>
      <p className="mt-7 text-base leading-6 text-slate-900">{copy.approvedTotal}</p>
      <p className="mt-1 text-[32px] font-extrabold leading-10 tracking-tight text-slate-950">₹ {amountFormatter.format(approvedTotal)}</p>
    </section>
  );
}
