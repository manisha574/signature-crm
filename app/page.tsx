import { Suspense } from "react";
import { cookies } from "next/headers";
import DashboardPage from "./components/DashboardPage";
import DashboardShell from "./components/DashboardShell";
import { dashboards, isDashboardRole } from "./lib/dashboards";

function renderDashboard(role: keyof typeof dashboards) {
  const config = dashboards[role];
  return <DashboardShell config={config}><DashboardPage config={config} /></DashboardShell>;
}

async function DashboardFromCookie() {
  const previewEnabled = process.env.NEXT_PUBLIC_ENABLE_ROLE_PREVIEW === "true";
  const cookieStore = await cookies();
  const cookieRole = cookieStore.get("dashboard-role-preview")?.value;
  const role = previewEnabled && isDashboardRole(cookieRole) ? cookieRole : "pa";
  // The preview cookie grants no real access; production role comes from the signed-in session and permissions are enforced by the backend.
  return renderDashboard(role);
}

export default function Home() {
  return <Suspense fallback={renderDashboard("pa")}><DashboardFromCookie /></Suspense>;
}
