import type { RankPromotionProgress, UserProfile } from "../lib/mock-data";
import { getNextAssociateRank } from "../lib/mock-data";
import { dashboardCopy } from "../lib/mock-data";
import { Icon } from "./icons";

type RankProgressProps = {
  progress: RankPromotionProgress;
  user: UserProfile;
  copy: typeof dashboardCopy.rankProgress;
};

export default function RankProgress({ progress, user, copy }: RankProgressProps) {
  const totalTarget = progress.criteria.reduce((total, criterion) => total + criterion.target, 0);
  const totalAchieved = Math.min(
    totalTarget,
    progress.criteria.reduce((total, criterion) => total + criterion.achieved, 0),
  );
  const remaining = Math.max(0, totalTarget - totalAchieved);
  const percentage = totalTarget > 0 ? Math.round((totalAchieved / totalTarget) * 100) : 0;
  const nextRank = getNextAssociateRank(user.associateRank);

  return (
    <section aria-labelledby="rank-progress-title" className="rounded-card border border-card-border bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.09)] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <Icon name="award" className="mt-0.5 h-8 w-8 shrink-0 text-amber-500" />
          <div>
            <h2 id="rank-progress-title" className="text-xl font-bold leading-6 tracking-tight text-slate-950">{copy.title}</h2>
            <p className="mt-1 text-xl font-bold text-primary">
              {progress.fromRank}{nextRank && ` → ${nextRank}`}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-[13px] font-medium text-slate-800 sm:text-sm">
          <Icon name="bookings" className="h-4 w-4" />
          {copy.targetPeriod} {progress.targetPeriodMonths} {copy.months}
        </span>
      </div>

      <div className="mt-5 space-y-2 text-[15px] leading-6 text-slate-900">
        {progress.criteria.map((criterion) => (
          <p key={criterion.label}>
            {copy.target} <strong className="font-bold">{criterion.target} {criterion.label}</strong>
          </p>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-3">
        <div
          role="progressbar"
          aria-label={copy.progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percentage}
          className="h-6 min-w-0 flex-1 overflow-hidden rounded-full bg-card-border"
        >
          <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${percentage}%` }} />
        </div>
        <span className="min-w-8 text-sm font-semibold tabular-nums text-slate-900">{percentage}%</span>
      </div>

      <div className="mt-5 flex items-center justify-between gap-4 text-[15px] text-slate-900">
        <p>{copy.achieved} <strong className="font-bold tabular-nums">{totalAchieved}</strong></p>
        <p>{copy.remaining} <strong className="font-bold tabular-nums">{remaining}</strong></p>
      </div>
    </section>
  );
}
