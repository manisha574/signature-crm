import { describe, expect, it } from "vitest";
import { dashboards } from "@/app/lib/dashboards";
import { commissionDashboardAccessForIdentity } from "@/app/lib/admin-commission-access";
import { ROLE_PERMISSIONS } from "@/src/config/authorization/authorization";

const labels = [
  "Commission Overview",
  "Commission Records",
  "Payout Requests",
  "Approval Queue",
  "Payouts (Disbursed)",
  "Commission Rules",
  "Hierarchy & Targets",
];
const routes = [
  "/admin/commission",
  "/admin/commission/records",
  "/admin/commission/payout-requests",
  "/admin/commission/approval-queue",
  "/admin/commission/disbursed",
  "/admin/commission/rules",
  "/admin/commission/hierarchy-targets",
];

describe("Commission & Payouts sidebar and access", () => {
  it.each(["admin", "super-admin"] as const)("shows all seven pages for %s", (role) => {
    const parent = dashboards[role].sidebar.items.find((item) => item.id === "commission-payouts");
    expect(parent).toMatchObject({
      label: "Commission & Payouts",
      autoExpandOnActive: true,
      highlightActiveChild: true,
    });
    expect(parent?.children?.map((item) => item.label)).toEqual(labels);
    expect(parent?.children?.map((item) => item.href)).toEqual(routes);
  });

  it("does not add the dropdown to other dashboards", () => {
    for (const [role, config] of Object.entries(dashboards)) {
      if (role === "admin" || role === "super-admin") continue;
      expect(config.sidebar.items.find((item) => item.id === "commission-payouts")?.children ?? []).toEqual([]);
    }
  });

  it("allows both office roles to enter while preserving Super Admin-only management permissions", () => {
    const makeIdentity = (officeRole: "ADMIN" | "SUPER_ADMIN") => ({
      id: `${officeRole.toLowerCase()}-account`, auth_user_id: `${officeRole.toLowerCase()}-auth`, sg_id: null,
      account_type: "OFFICE" as const, office_role: officeRole, associate_rank: null,
      account_status: "ACTIVE" as const, display_name: officeRole, mobile: null,
      permissions: ROLE_PERMISSIONS[officeRole],
    });
    const admin = commissionDashboardAccessForIdentity(makeIdentity("ADMIN"));
    const superAdmin = commissionDashboardAccessForIdentity(makeIdentity("SUPER_ADMIN"));

    expect(admin?.config.role).toBe("admin");
    expect(admin).toMatchObject({ canManagePolicy: false, canCreateTargets: false, canEvaluateTargets: true, canManagePayouts: false, canViewGlobalReports: false, canViewTransactions: true, canCreateTransactions: false, canPreviewCommission: false, canManageCalculations: false, canSetFinalPrice: false, canManageStatements: true, isSuperAdmin: false });
    expect(superAdmin?.config.role).toBe("super-admin");
    expect(superAdmin).toMatchObject({ canManagePolicy: true, canCreateTargets: true, canEvaluateTargets: true, canManagePayouts: true, canViewGlobalReports: true, canViewTransactions: true, canCreateTransactions: true, canPreviewCommission: true, canManageCalculations: true, canSetFinalPrice: true, canManageStatements: true, isSuperAdmin: true });
    expect(ROLE_PERMISSIONS.ADMIN).toContain("financial_config.view");
    expect(ROLE_PERMISSIONS.ADMIN).not.toContain("financial_config.manage");
    expect(ROLE_PERMISSIONS.ADMIN).not.toContain("commissions.calculate");
  });

  it("denies roles outside Admin and Super Admin", () => {
    const associate = {
      id: "associate-account", auth_user_id: "associate-auth", sg_id: "PA0001", account_type: "ASSOCIATE" as const,
      office_role: null, associate_rank: "PA" as const, account_status: "ACTIVE" as const,
      display_name: "Associate", mobile: null, permissions: ROLE_PERMISSIONS.PA,
    };
    expect(commissionDashboardAccessForIdentity(associate)).toBeNull();
  });
});
