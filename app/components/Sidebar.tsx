"use client";

import { useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import type { DashboardConfig, SidebarItem } from "../lib/dashboards/types";
import { Icon } from "./icons";
import Logo from "./Logo";
import SidebarGroup from "./SidebarGroup";
import SignOutButton from "./SignOutButton";

function subscribeToHash(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

function getHash() {
  return window.location.hash;
}

type SidebarProps = {
  onNavigate?: () => void;
  config: DashboardConfig["sidebar"];
  permissions: DashboardConfig["permissions"];
  submenuPrefix: string;
};

export default function Sidebar({ onNavigate, config, permissions, submenuPrefix }: SidebarProps) {
  const pathname = usePathname();
  const [expansionOverride, setExpansionOverride] = useState<Record<string, boolean>>({});
  const activeHash = useSyncExternalStore(subscribeToHash, getHash, () => "");

  const visibleItems = config.items.filter((item) => !item.requires || permissions[item.requires]);
  const visibleChildren = (item: SidebarItem) => (item.children ?? []).filter((child) => !child.requires || permissions[child.requires]);

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col bg-sidebar text-white">
      <div className="flex h-24 shrink-0 flex-col items-center justify-center gap-1 border-b border-white/10 px-5">
        <div className="w-[208px] max-w-full rounded-[10px] bg-white p-1"><Logo priority /></div>
        <p className="text-sm leading-4 text-slate-300">Real Estate CRM</p>
      </div>

      <nav aria-label={config.navigationLabel} style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(148,163,184,.55) transparent" }} className={`min-h-0 flex-1 overflow-y-auto px-3 ${config.showChildBullets ? "py-2" : "py-4"}`}>
        <ul className={config.showChildBullets ? "space-y-0.5" : "space-y-1"}>
          {visibleItems.map((item) => {
            const children = visibleChildren(item);
            const hasChildren = children.length > 0;
            const activeChild = children.some((child) => child.href.startsWith("#")
              ? activeHash === child.href
              : pathname === child.href || pathname.startsWith(`${child.href}/`));
            const expanded = expansionOverride[item.id] ?? (item.autoExpandOnActive && activeChild ? true : item.defaultExpanded ?? false);
            const activePath = `${pathname}${activeHash}`;
            const isActive = item.href === pathname || (item.id === "bookings" && pathname === "/bookings");
            if (hasChildren) {
              return (
                <SidebarGroup
                  key={item.id}
                  label={item.label}
                  icon={item.icon}
                  items={children}
                  expanded={expanded}
                  highlightActive={item.highlightActiveChild ?? false}
                  submenuId={`${submenuPrefix}-${item.id}`}
                  showChildBullets={config.showChildBullets ?? false}
                  compact={config.showChildBullets ?? false}
                  onToggle={() => setExpansionOverride((previous) => ({ ...previous, [item.id]: !expanded }))}
                  onNavigate={onNavigate}
                  activePath={activePath}
                />
              );
            }

            return (
              <li key={item.id}>
                <a
                  href={item.href ?? "#"}
                  onClick={onNavigate}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex ${config.showChildBullets ? "min-h-10 gap-3 px-3 text-sm" : "min-h-12 gap-4 px-3 text-[15px]"} items-center rounded-control transition-colors focus-visible:outline-offset-2 ${isActive ? "bg-primary font-semibold text-white shadow-sm" : "text-slate-100 hover:bg-white/10"}`}
                >
                  <Icon name={item.icon} className={config.showChildBullets ? "h-5 w-5 shrink-0" : "h-6 w-6 shrink-0"} />
                  <span>{item.label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* <div className="shrink-0 border-t border-white/10 p-3">
  <a href="#logout" onClick={onNavigate} className="flex min-h-12 items-center gap-4 rounded-control px-3 text-[15px] text-slate-100 transition-colors hover:bg-white/10 focus-visible:outline-offset-2">
    <Icon name="logout" className="h-6 w-6 shrink-0" />
    <span>{config.logoutLabel}</span>
  </a>
</div> */}
<div className="shrink-0 border-t border-white/10 p-3">
  <SignOutButton compact={config.showChildBullets ?? false} />
</div>
    </aside>
  );
}
