"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Icon } from "./icons";
import Logo from "./Logo";
import { dashboardCopy, isVisibleWhen, navigationItems, userProfile } from "../lib/mock-data";

type SidebarProps = {
  onNavigate?: () => void;
  copy: typeof dashboardCopy.sidebar;
  submenuId: string;
};

export default function Sidebar({ onNavigate, copy, submenuId }: SidebarProps) {
  const pathname = usePathname();
  const [expansionOverride, setExpansionOverride] = useState<{ pathname: string; expanded: boolean } | null>(null);
  const routeExpandsPayments = pathname.startsWith("/payments/");
  const paymentsExpanded = expansionOverride?.pathname === pathname
    ? expansionOverride.expanded
    : routeExpandsPayments;

  const visibleNavigationItems = navigationItems.filter((item) => isVisibleWhen(item.visibleWhen, userProfile));

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col bg-sidebar text-white">
      <div className="flex h-24 shrink-0 flex-col items-center justify-center gap-1 border-b border-white/10 px-5">
        <div className="w-[208px] max-w-full rounded-[10px] bg-white p-1">
          <Logo priority />
        </div>
        <p className="text-sm leading-4 text-slate-300">Real Estate CRM</p>
      </div>

      <nav aria-label={copy.navigation} className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {visibleNavigationItems.map((item) => {
            const visibleChildren = item.children?.filter((child) => isVisibleWhen(child.visibleWhen, userProfile));
            const hasVisibleChildren = Boolean(visibleChildren?.length);
            return (
              <li key={item.label}>
                {hasVisibleChildren ? (
                  <button
                    type="button"
                    aria-expanded={paymentsExpanded}
                    aria-controls={submenuId}
                    onClick={() => setExpansionOverride({ pathname, expanded: !paymentsExpanded })}
                    className="flex min-h-12 w-full items-center gap-4 rounded-control px-3 text-left text-[15px] text-slate-100 transition-colors hover:bg-white/10 focus-visible:outline-offset-2"
                  >
                    <Icon name={item.icon} className="h-6 w-6 shrink-0" />
                    <span className="flex-1">{item.label}</span>
                    <Icon name="chevron" className={`h-4 w-4 transition-transform ${paymentsExpanded ? "rotate-0" : "-rotate-90"}`} />
                  </button>
                ) : (
                  <a
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={item.label === "Dashboard" ? "page" : undefined}
                    className={`flex min-h-12 items-center gap-4 rounded-control px-3 text-[15px] transition-colors focus-visible:outline-offset-2 ${item.label === "Dashboard" ? "bg-primary font-semibold text-white shadow-sm" : "text-slate-100 hover:bg-white/10"}`}
                  >
                    <Icon name={item.icon} className="h-6 w-6 shrink-0" />
                    <span>{item.label}</span>
                  </a>
                )}
                {hasVisibleChildren && visibleChildren && (
                  <ul id={submenuId} hidden={!paymentsExpanded} className="ml-6 mt-1 space-y-0.5 border-l border-white/15 pl-4">
                    {visibleChildren.map((child) => (
                      <li key={child.label}>
                        <a href={child.href} onClick={onNavigate} className="flex min-h-9 items-center rounded-md px-2 text-[14px] text-slate-200 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-offset-2">
                          {child.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="shrink-0 border-t border-white/10 p-3">
        <a href="#logout" onClick={onNavigate} className="flex min-h-12 items-center gap-4 rounded-control px-3 text-[15px] text-slate-100 transition-colors hover:bg-white/10 focus-visible:outline-offset-2">
          <Icon name="logout" className="h-6 w-6 shrink-0" />
          <span>{copy.logout}</span>
        </a>
      </div>
    </aside>
  );
}
