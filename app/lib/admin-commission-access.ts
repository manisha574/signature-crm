import { connection } from "next/server";
import { redirect } from "next/navigation";
import { resolveIdentity } from "@/src/lib/auth/identity";
import { dashboardForIdentity, pickDashboard } from "./dashboard-access";
import { dashboards } from "./dashboards";
import { PERMISSIONS } from "@/src/config/authorization/authorization";
import type { Identity } from "@/src/lib/auth/types";

export function commissionDashboardAccessForIdentity(identity: Identity) {
  const dashboard = pickDashboard(identity);
  if ((dashboard !== "admin" && dashboard !== "super-admin") || !identity.permissions.includes(PERMISSIONS.FINANCIAL_CONFIG_VIEW)) return null;

  return {
    config: dashboardForIdentity(dashboards[dashboard], identity),
    canManagePolicy: identity.office_role === "SUPER_ADMIN" && identity.permissions.includes(PERMISSIONS.FINANCIAL_CONFIG_MANAGE),
    canCreateTargets: identity.office_role === "SUPER_ADMIN" && identity.permissions.includes(PERMISSIONS.COMMISSIONS_CALCULATE),
    canEvaluateTargets: identity.permissions.includes(PERMISSIONS.COMMISSION_STATEMENTS_MANAGE),
    canManagePayouts: identity.office_role === "SUPER_ADMIN" && identity.permissions.includes(PERMISSIONS.PAYOUTS_MANAGE),
    canViewGlobalReports: identity.office_role === "SUPER_ADMIN" && identity.permissions.includes(PERMISSIONS.REPORTS_VIEW),
    canViewTransactions: identity.permissions.includes(PERMISSIONS.FINANCIAL_TRANSACTIONS_VIEW),
    canCreateTransactions: identity.office_role === "SUPER_ADMIN" && identity.permissions.includes(PERMISSIONS.FINANCIAL_TRANSACTIONS_CREATE),
    canPreviewCommission: identity.office_role === "SUPER_ADMIN" && identity.permissions.includes(PERMISSIONS.COMMISSIONS_PREVIEW),
    canManageCalculations: identity.office_role === "SUPER_ADMIN" && identity.permissions.includes(PERMISSIONS.COMMISSIONS_CALCULATE),
    canSetFinalPrice: identity.office_role === "SUPER_ADMIN" && identity.permissions.includes(PERMISSIONS.FINANCIAL_TRANSACTIONS_CREATE),
    canManageStatements: identity.permissions.includes(PERMISSIONS.COMMISSION_STATEMENTS_MANAGE),
    isSuperAdmin: identity.office_role === "SUPER_ADMIN",
  };
}

export async function getCommissionDashboardAccess() {
  await connection();
  const identity = await resolveIdentity();
  if (!identity) redirect("/login");
  return commissionDashboardAccessForIdentity(identity);
}

export async function getAdminCommissionDashboardConfig() {
  const access = await getCommissionDashboardAccess();
  return access?.config ?? null;
}

export async function getCommissionRulesPageAccess() {
  return getCommissionDashboardAccess();
}
