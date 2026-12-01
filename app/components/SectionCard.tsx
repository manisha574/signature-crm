import type { IconName } from "../lib/mock-data";
import { Icon } from "./icons";

export default function SectionCard({ title, icon, children, action }: { title: React.ReactNode; icon: IconName; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="min-w-0 rounded-card border border-card-border bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.09)] sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex min-w-0 items-center gap-3 text-xl font-bold tracking-tight text-slate-950">
          <Icon name={icon} className="h-6 w-6 shrink-0 text-primary" />
          {title}
        </h2>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}
