"use client";

import type { DashboardRole } from "../lib/dashboards/types";
import { useRouter } from "next/navigation";

const roleOptions: { value: DashboardRole; label: string }[] = [
  { value: "pa", label: "Property Associate (PA)" },
  { value: "spa", label: "Senior Property Advisor (SPA)" },
  { value: "tm", label: "Team Manager (TM)" },
  { value: "in-office", label: "In-Office Associate" },
  { value: "admin", label: "Admin" },
  { value: "super-admin", label: "Super Admin" },
  { value: "customer", label: "Customer" },
];

export default function RolePreview({ role, navigateToDashboard = false }: { role: DashboardRole; navigateToDashboard?: boolean }) {
  const router = useRouter();
  if (process.env.NEXT_PUBLIC_ENABLE_ROLE_PREVIEW !== "true") return null;

  function selectRole(value: DashboardRole) {
    // This mock preview grants no real access; permissions are enforced by the backend and production role comes from the signed-in session.
    document.cookie = `dashboard-role-preview=${encodeURIComponent(value)}; Path=/; Max-Age=2592000; SameSite=Lax`;
    if (navigateToDashboard) {
      router.push("/");
    } else {
      router.refresh();
    }
  }

  return (
    <label className="fixed bottom-4 right-14 z-50 flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-[10px] font-medium text-white shadow-lg sm:px-3 sm:py-2 sm:text-xs">
      <span className="hidden sm:inline">Preview as</span>
      <select value={role} onChange={(event) => selectRole(event.target.value as DashboardRole)} aria-label="Preview as" className="max-w-32 rounded-md border border-slate-600 bg-slate-800 px-2 py-1 text-[10px] text-white focus-visible:outline-offset-2 sm:max-w-40 sm:text-xs">
        {roleOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
  );
}
