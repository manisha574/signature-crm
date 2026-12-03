"use client";

import { useEffect, useRef, useState } from "react";
import { dashboardCopy } from "../lib/mock-data";
import type { DashboardConfig } from "../lib/dashboards/types";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function DashboardShell({ children, config }: { children: React.ReactNode; config: DashboardConfig }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);

  useEffect(() => {
    if (!sidebarOpen) {
      if (returnFocus.current) {
        returnFocus.current = false;
        toggleRef.current?.focus();
      }
      return;
    }

    returnFocus.current = true;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [sidebarOpen]);

  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <div className="fixed inset-y-0 left-0 z-40 hidden lg:block">
        <Sidebar config={config.sidebar} permissions={config.permissions} submenuPrefix="desktop" />
      </div>

      <div aria-hidden={!sidebarOpen} inert={!sidebarOpen} className={`fixed inset-y-0 left-0 z-50 transition-transform duration-200 ease-out lg:hidden ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <Sidebar config={config.sidebar} permissions={config.permissions} submenuPrefix="mobile" onNavigate={() => setSidebarOpen(false)} />
      </div>

      {sidebarOpen && (
        <button type="button" aria-label={dashboardCopy.topbar.closeNavigation} onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-40 cursor-default bg-slate-950/55 backdrop-blur-[1px] lg:hidden" />
      )}

      <div className="min-h-screen min-w-0 lg:ml-64">
        <Topbar
          user={config.user}
          copy={{ ...dashboardCopy.topbar, title: config.topbar.title, notifications: config.topbar.notificationsLabel, userMenu: config.topbar.userMenuLabel }}
          actions={config.topbar.actions}
          badge={config.topbar.badge}
          notificationsEnabled={config.role === "admin" || config.role === "super-admin"}
          toggleRef={toggleRef}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((open) => !open)}
        />
        <main className="min-w-0 p-4 sm:p-5">
          {children}
        </main>
      </div>
    </div>
  );
}
