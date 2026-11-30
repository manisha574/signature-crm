import { dashboardCopy, formatAccountType, type UserProfile } from "../lib/mock-data";

export default function WelcomeBanner({ user, copy }: { user: UserProfile; copy: typeof dashboardCopy.welcome }) {
  return (
    <section aria-labelledby="welcome-title" className="rounded-card bg-banner px-5 py-4 sm:px-7 sm:py-5">
      <h2 id="welcome-title" className="text-xl font-bold leading-tight tracking-tight text-slate-950 sm:text-[24px]">
        {copy.prefix}, {user.name}
      </h2>
      <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px] leading-6 text-slate-900 sm:text-base">
        <span>{formatAccountType(user)}</span>
        <span aria-hidden="true" className="hidden text-slate-500 sm:inline">|</span>
        <span>{copy.associateId}: {user.associateId}</span>
        <span aria-hidden="true" className="hidden text-slate-500 sm:inline">|</span>
        <span>{copy.upline}: {user.upline}</span>
      </p>
    </section>
  );
}
