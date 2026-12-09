import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import DashboardShell from "../components/DashboardShell";
import NoAccess from "../components/NoAccess";
import BookingsList from "../components/bookings/BookingsList";
import { dashboards } from "../lib/dashboards";
import { dashboardForIdentity, pickDashboard } from "../lib/dashboard-access";
import { resolveIdentity } from "@/src/lib/auth/identity";

export const metadata: Metadata = {
  title: "Bookings | Signature Developers CRM",
  description: "Manage plot bookings, track status and payment progress.",
};

export const instant = false;

export default async function BookingsPage() {
  await connection();
  const identity = await resolveIdentity();
  if (!identity) redirect("/login");

  const role = pickDashboard(identity);
  const config = role ? dashboardForIdentity(dashboards[role], identity) : null;
  if (!config?.sidebar.items.some((item) => item.id === "bookings")) return <NoAccess />;

  return (
    <DashboardShell config={config}>
      <BookingsList />
    </DashboardShell>
  );
}
