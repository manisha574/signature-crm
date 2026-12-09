import type { QuickAction, UserProfile } from "../lib/mock-data";
import { isVisibleWhen } from "../lib/mock-data";
import { Icon } from "./icons";

type QuickActionsProps = {
  actions: QuickAction[];
  user: UserProfile;
  copy: { title: string };
  columns?: 2 | 4 | 5;
};

const toneClasses = {
  blue: { tile: "border-blue-200 bg-[#e8f1ff]", icon: "text-blue-700" },
  purple: { tile: "border-purple-200 bg-[#f1eaff]", icon: "text-purple-700" },
  green: { tile: "border-green-200 bg-[#e7f8ee]", icon: "text-green-700" },
  amber: { tile: "border-amber-200 bg-[#fff6df]", icon: "text-amber-700" },
  neutral: { tile: "border-slate-200 bg-slate-100", icon: "text-slate-800" },
} as const;

export default function QuickActions({ actions, user, copy, columns = 2 }: QuickActionsProps) {
  const visibleActions = actions.filter((action) => isVisibleWhen(action.visibleWhen, user));
  if (visibleActions.length === 0) return null;
  const gridColumns = columns === 5
    ? "grid-cols-[repeat(auto-fit,minmax(90px,1fr))] min-[375px]:grid-cols-3 min-[768px]:grid-cols-3 min-[1440px]:grid-cols-5"
    : columns === 4
      ? "grid-cols-[repeat(auto-fit,minmax(104px,1fr))]"
      : "grid-cols-2";

  return (
    <section aria-labelledby="quick-actions-title" className="rounded-card border border-card-border bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.09)] sm:p-6">
      <h2 id="quick-actions-title" className="flex items-center gap-3 text-xl font-bold tracking-tight text-slate-950">
        <Icon name="lightning" className="h-7 w-7 text-amber-500" />
        {copy.title}
      </h2>
      <div className={`mt-4 grid ${gridColumns} gap-3`}>
        {visibleActions.map((action) => (
          <a
            key={action.label}
            href={action.href}
            className={`flex min-h-20 min-w-0 flex-col items-center justify-center gap-1.5 overflow-hidden rounded-control border p-3 text-center text-[13px] font-medium leading-tight break-words text-slate-900 transition-colors hover:brightness-[0.98] focus-visible:outline-offset-2 sm:min-h-[84px] ${toneClasses[action.tone].tile}`}
          >
            <Icon name={action.icon} className={`h-7 w-7 shrink-0 ${toneClasses[action.tone].icon}`} />
            <span className="min-w-0 max-w-full text-center text-[13px] leading-tight break-words">{action.label}</span>
            {action.secondLine && <span className="min-w-0 max-w-full text-center text-xs leading-tight break-words text-slate-700">{action.secondLine}</span>}
          </a>
        ))}
      </div>
    </section>
  );
}
