import type { RankPromotionProgress, UserProfile } from "../lib/mock-data";
import { getNextAssociateRank } from "../lib/mock-data";
import { dashboardCopy } from "../lib/mock-data";
import { Fragment } from "react";
import { Icon } from "./icons";

type RankProgressProps = {
  progress: RankPromotionProgress;
  user: UserProfile;
  copy: typeof dashboardCopy.rankProgress;
};

function getCriterionState(achieved: number, target: number) {
  return achieved >= target ? "complete" : "incomplete";
}

export default function RankProgress({ progress, user, copy }: RankProgressProps) {
  const qualifyingCriterion = progress.criteria.at(-1);
  const target = qualifyingCriterion?.target ?? 0;
  const achieved = qualifyingCriterion?.achieved ?? 0;
  const remaining = Math.max(0, target - achieved);
  const percentage = target > 0 ? Math.min(100, Math.round((achieved / target) * 100)) : 0;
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

      {progress.criteria.length > 1 ? (
        <div className="mt-5 grid items-stretch gap-2 sm:grid-cols-[1fr_auto_1fr]">
          {progress.criteria.map((criterion, index) => {
            const criterionState = getCriterionState(criterion.achieved, criterion.target);
            const resultTone = criterionState === "complete"
              ? "bg-success-soft text-green-800"
              : "bg-[var(--color-warning-soft)] text-amber-800";

            return (
              <Fragment key={criterion.title ?? criterion.label}>
                {index > 0 && <span aria-hidden="true" className="hidden items-center justify-center text-3xl font-semibold text-slate-900 sm:flex">+</span>}
                <div className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3 sm:p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <Icon name={criterion.icon ?? "targets"} className="h-7 w-7 shrink-0 text-primary" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800">{criterion.title ?? copy.target}</p>
                      <p className="text-sm text-slate-700">{criterion.description ?? `${criterion.target} ${criterion.label}`}</p>
                    </div>
                  </div>
                  <div className={`shrink-0 rounded-lg px-2 py-1 text-right ${resultTone}`}>
                    <p className="text-xs font-medium leading-4">Achieved</p>
                    <p className="text-sm font-bold leading-5 tabular-nums">{criterion.achieved} / {criterion.target}</p>
                  </div>
                </div>
              </Fragment>
            );
          })}
        </div>
      ) : (
        <div className="mt-5 space-y-2 text-[15px] leading-6 text-slate-900">
          {progress.criteria.map((criterion) => <p key={criterion.label}>{copy.target} <strong className="font-bold">{criterion.target} {criterion.label}</strong></p>)}
        </div>
      )}

      <div className="mt-4 flex items-center gap-3">
        <div
          role="progressbar"
          aria-label={copy.progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percentage}
          className="h-6 min-w-0 flex-1 overflow-hidden rounded-full bg-card-border"
        >
          <div className="h-full rounded-full bg-customer-icon transition-[width]" style={{ width: `${percentage}%` }} />
        </div>
        <span className="min-w-8 text-sm font-semibold tabular-nums text-slate-900">{percentage}%</span>
      </div>

      {progress.showSummary !== false && (
        <div className="mt-5 flex items-center justify-between gap-4 text-[15px] text-slate-900">
          <p>{copy.achieved} <strong className="font-bold tabular-nums">{achieved}</strong></p>
          <p>{copy.remaining} <strong className="font-bold tabular-nums">{remaining}</strong></p>
        </div>
      )}
    </section>
  );
}
