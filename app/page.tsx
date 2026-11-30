import { Suspense } from "react";
import DashboardPage from "./components/DashboardPage";
import DashboardShell from "./components/DashboardShell";
import { dashboards, isDashboardRole } from "./lib/dashboards";

function renderDashboard(role: keyof typeof dashboards) {
  const config = dashboards[role];
  return <DashboardShell config={config}><DashboardPage config={config} /></DashboardShell>;
}

async function DashboardPreview({ searchParams }: { searchParams: Promise<{ role?: string | string[] }> }) {
  const { role: requestedRole } = await searchParams;
  const roleParam = typeof requestedRole === "string" ? requestedRole : undefined;
  const role = isDashboardRole(roleParam) ? roleParam : "pa";
  return renderDashboard(role);
}

export default function Home(props: PageProps<"/">) {
  // Production role comes from the signed-in session; real permission checks are enforced by the backend, not this UI.
  if (process.env.NODE_ENV === "production") return renderDashboard("pa");

  return (
    <Suspense fallback={renderDashboard("pa")}>
      <DashboardPreview searchParams={props.searchParams} />
    </Suspense>
  );
}
