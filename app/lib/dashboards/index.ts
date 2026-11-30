import { adminDashboard } from "./admin";
import { customerDashboard } from "./customer";
import { inOfficeDashboard } from "./in-office";
import { paDashboard } from "./pa";
import { spaDashboard } from "./spa";
import { superAdminDashboard } from "./super-admin";
import { tmDashboard } from "./tm";
import type { DashboardConfig, DashboardRole } from "./types";

export const dashboards: Record<DashboardRole, DashboardConfig> = {
  pa: paDashboard,
  spa: spaDashboard,
  tm: tmDashboard,
  "in-office": inOfficeDashboard,
  admin: adminDashboard,
  "super-admin": superAdminDashboard,
  customer: customerDashboard,
};

export function isDashboardRole(value: string | undefined): value is DashboardRole {
  return value !== undefined && Object.hasOwn(dashboards, value);
}
