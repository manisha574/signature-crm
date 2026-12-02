import type { RefObject } from "react";
import Link from "next/link";
import { formatAccountType, type UserProfile } from "../lib/mock-data";
import type { TopbarAction } from "../lib/dashboards/types";
import { Icon } from "./icons";

type TopbarProps = {
  user: UserProfile;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  copy: { title: string; openNavigation: string; closeNavigation: string; notifications: string; userMenu: string };
  toggleRef: RefObject<HTMLButtonElement | null>;
  actions: TopbarAction[];
  badge?: string;
};

export default function Topbar({ user, sidebarOpen, onToggleSidebar, copy, toggleRef, actions, badge }: TopbarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 shadow-[0_1px_4px_rgba(15,23,42,0.06)] sm:px-6">
      <div className="flex min-w-0 items-center gap-2 sm:gap-4">
        <button ref={toggleRef} type="button" aria-label={sidebarOpen ? copy.closeNavigation : copy.openNavigation} aria-expanded={sidebarOpen} onClick={onToggleSidebar} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-offset-2">
          <Icon name="menu" className="h-6 w-6" />
        </button>
        <h1 className="truncate text-xl font-bold tracking-tight text-slate-950 sm:text-[22px]">{copy.title}</h1>
        {badge && <span className="hidden shrink-0 rounded-control bg-banner px-2.5 py-1 text-xs font-semibold text-slate-800 sm:inline-flex">{badge}</span>}
      </div>

      <div className="ml-2 flex shrink-0 items-center gap-1 sm:ml-4 sm:gap-3 xl:gap-4">
        {actions.map((action) => (
          action.href ? (
            <Link key={action.label} href={action.href} aria-label={action.label} title={action.secondLine} className={`inline-flex h-9 w-9 items-center justify-center gap-2 rounded-lg px-1 text-sm font-semibold text-white shadow-sm focus-visible:outline-offset-2 sm:h-10 sm:w-10 sm:px-2 xl:w-auto xl:px-3 ${action.tone === "green" ? "bg-green-600 hover:bg-green-700" : "bg-primary hover:bg-blue-700"}`}>
              <Icon name={action.icon} className="h-5 w-5 shrink-0" />
              <span className="hidden xl:inline">{action.label}</span>
            </Link>
          ) : (
            <button key={action.label} type="button" aria-label={action.label} title={action.secondLine} className={`inline-flex h-9 w-9 items-center justify-center gap-2 rounded-lg px-1 text-sm font-semibold text-white shadow-sm focus-visible:outline-offset-2 sm:h-10 sm:w-10 sm:px-2 xl:w-auto xl:px-3 ${action.tone === "green" ? "bg-green-600 hover:bg-green-700" : "bg-primary hover:bg-blue-700"}`}>
              <Icon name={action.icon} className="h-5 w-5 shrink-0" />
              <span className="hidden xl:inline">{action.label}</span>
            </button>
          )
        ))}
        <button type="button" aria-label={copy.notifications} className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-offset-2">
          <Icon name="bell" className="h-6 w-6" />
          <span className="absolute right-2 top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-red-500" />
        </button>
        <button type="button" aria-label={copy.userMenu} className="flex items-center gap-3 rounded-lg py-1 pl-1 pr-0.5 text-left transition-colors hover:bg-slate-50 focus-visible:outline-offset-2">
          <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full border border-amber-300 bg-sidebar text-base font-semibold text-white shadow-sm">{user.initials}</span>
          <span className="hidden min-w-0 sm:block">
            <span className="block truncate text-[15px] font-bold leading-5 text-slate-950">{user.name}</span>
            <span className="block truncate text-sm italic leading-5 text-slate-700">{formatAccountType(user)}</span>
          </span>
          <Icon name="chevron" className="hidden h-4 w-4 rotate-0 text-slate-600 sm:block" />
        </button>
      </div>
    </header>
  );
}
