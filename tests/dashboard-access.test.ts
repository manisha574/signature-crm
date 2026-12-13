import { describe, expect, it } from "vitest";
import { canAccessPaWorkspace, dashboardForIdentity, isAssociateDashboardUnderDevelopment, isInOfficeAssociateDashboardUnderDevelopment, isPendingAssociate, joiningLinkSponsorForIdentity, pickDashboard } from "@/app/lib/dashboard-access";
import { dashboards } from "@/app/lib/dashboards";
import { pendingPermissionsAllowed } from "@/src/lib/auth/joining";

describe("Associate dashboard access by account status", () => {
  it.each(["SPA", "TM", "AGM", "BM", "RBM", "ZBM", "EBP", "CBP"]) (
    "routes recognized %s Associates to the under-development placeholder, not PA",
    (rank) => {
      const identity = { account_type: "ASSOCIATE", associate_rank: rank, account_status: "ACTIVE" };
      expect(isAssociateDashboardUnderDevelopment(identity)).toBe(true);
      expect(pickDashboard(identity)).not.toBe("pa");
    },
  );

  it("keeps PA on the implemented dashboard and excludes non-Associate identities from the placeholder", () => {
    expect(isAssociateDashboardUnderDevelopment({ account_type: "ASSOCIATE", associate_rank: "PA", account_status: "ACTIVE" })).toBe(false);
    expect(isAssociateDashboardUnderDevelopment({ account_type: "OFFICE", office_role: "ADMIN", associate_rank: null, account_status: "ACTIVE" })).toBe(false);
  });

  it.each([
    [{ account_type: "OFFICE", office_role: "ADMIN", account_status: "ACTIVE" }, "admin"],
    [{ account_type: "OFFICE", office_role: "SUPER_ADMIN", account_status: "ACTIVE" }, "super-admin"],
    [{ account_type: "OFFICE", office_role: "IN_OFFICE_ASSOCIATE", account_status: "ACTIVE" }, "in-office"],
  ] as const)("leaves office routing unchanged for %s", (identity, dashboard) => {
    expect(isAssociateDashboardUnderDevelopment(identity)).toBe(false);
    expect(pickDashboard(identity)).toBe(dashboard);
  });

  it.each(["ACTIVE", "RESTRICTED", "PENDING_APPROVAL"])("shows the In-Office Associate placeholder for %s accounts", (account_status) => {
    const identity = { account_type: "OFFICE", office_role: "IN_OFFICE_ASSOCIATE", account_status };
    expect(isInOfficeAssociateDashboardUnderDevelopment(identity)).toBe(true);
    if (account_status === "PENDING_APPROVAL") expect(pickDashboard(identity)).toBeNull();
  });

  it("does not route other pending office roles to the In-Office Associate placeholder", () => {
    expect(isInOfficeAssociateDashboardUnderDevelopment({ account_type: "OFFICE", office_role: "ADMIN", account_status: "PENDING_APPROVAL" })).toBe(false);
    expect(isInOfficeAssociateDashboardUnderDevelopment({ account_type: "OFFICE", office_role: "SUPER_ADMIN", account_status: "PENDING_APPROVAL" })).toBe(false);
    expect(isInOfficeAssociateDashboardUnderDevelopment({ account_type: "ASSOCIATE", associate_rank: "SPA", account_status: "PENDING_APPROVAL" })).toBe(false);
  });

  it("shows the placeholder for pending non-PA Associates without granting a dashboard config", () => {
    expect(isAssociateDashboardUnderDevelopment({ account_type: "ASSOCIATE", associate_rank: "SPA", account_status: "PENDING_APPROVAL" })).toBe(true);
    expect(isAssociateDashboardUnderDevelopment({ account_type: "ASSOCIATE", associate_rank: "SPA", account_status: "REJECTED" })).toBe(false);
  });

  it.each([
    ["PA", "pa"],
    ["SPA", "spa"],
    ["TM", "tm"],
  ] as const)("routes a pending %s to its existing dashboard", (rank, dashboard) => {
    expect(pickDashboard({ account_type: "ASSOCIATE", associate_rank: rank, account_status: "PENDING_APPROVAL" })).toBe(dashboard);
  });

  it("does not extend pending dashboard access to office or customer accounts", () => {
    expect(pickDashboard({ account_type: "OFFICE", office_role: "ADMIN", account_status: "PENDING_APPROVAL" })).toBeNull();
    expect(pickDashboard({ account_type: "CUSTOMER", account_status: "PENDING_APPROVAL" })).toBeNull();
  });

  it("renders a pending Associate dashboard without module navigation or create actions", () => {
    const identity = {
      account_type: "ASSOCIATE",
      associate_rank: "SPA",
      account_status: "PENDING_APPROVAL",
      display_name: "Applicant Name",
      sg_id: "SD000123",
    };

    expect(isPendingAssociate(identity)).toBe(true);
    const view = dashboardForIdentity(dashboards.spa, identity);
    expect(view.user).toMatchObject({ name: "Applicant Name", associateId: "SD000123", accountStatus: "Pending Approval" });
    expect(view.sidebar.items.map((item) => item.id)).toEqual(["dashboard"]);
    expect(view.topbar.actions).toEqual([]);
    expect(Object.values(view.permissions).every((enabled) => !enabled)).toBe(true);
  });

  it("keeps server-side pending access limited to viewing the dashboard", () => {
    expect(pendingPermissionsAllowed("dashboard.view")).toBe(true);
    for (const permission of [
      "customers.create",
      "customers.view",
      "investors.create",
      "associates.create",
      "payments.view",
      "commissions.view",
      "registrations.approve",
    ]) {
      expect(pendingPermissionsAllowed(permission)).toBe(false);
    }
  });

  it("keeps approved Associate dashboard routing and permissions unchanged", () => {
    const identity = { account_type: "ASSOCIATE", associate_rank: "PA", account_status: "ACTIVE", display_name: "Approved PA Applicant", sg_id: "SG000801" };
    expect(pickDashboard(identity)).toBe("pa");
    expect(canAccessPaWorkspace(identity)).toBe(true);
    expect(dashboardForIdentity(dashboards.pa, identity).user).toMatchObject({ name: "Approved PA Applicant", associateId: "SG000801", associateRank: "PA", accountStatus: "Active" });
    expect(dashboards.pa.permissions.financial).toBe(true);
  });

  it("keeps pending PAs on the restricted dashboard and denies PA workspace routes", () => {
    const identity = { account_type: "ASSOCIATE", associate_rank: "PA", account_status: "PENDING_APPROVAL", display_name: "Pending PA", sg_id: "SG000802" };
    expect(pickDashboard(identity)).toBe("pa");
    expect(canAccessPaWorkspace(identity)).toBe(false);
    expect(dashboardForIdentity(dashboards.pa, identity).sidebar.items.map((item) => item.id)).toEqual(["dashboard"]);
  });

  it("shows the Workflow 1 link panel only for authenticated identities with Associate-creation permission", () => {
    const permission = ["associates.create"];
    expect(joiningLinkSponsorForIdentity({ account_type: "OFFICE", office_role: "SUPER_ADMIN", account_status: "ACTIVE", display_name: "Sahil", permissions: permission }))
      .toEqual({ name: "Sahil", rank: "Super Admin" });
    expect(joiningLinkSponsorForIdentity({ account_type: "ASSOCIATE", associate_rank: "SPA", account_status: "ACTIVE", display_name: "Ravi", permissions: permission }))
      .toEqual({ name: "Ravi", rank: "SPA" });
    expect(joiningLinkSponsorForIdentity({ account_type: "OFFICE", office_role: "ADMIN", account_status: "ACTIVE", display_name: "Admin", permissions: permission }))
      .toEqual({ name: "Admin", rank: "Admin" });
    expect(joiningLinkSponsorForIdentity({ account_type: "ASSOCIATE", associate_rank: "PA", account_status: "ACTIVE", display_name: "PA", permissions: [] })).toBeNull();
    expect(joiningLinkSponsorForIdentity({ account_type: "OFFICE", office_role: "SUPER_ADMIN", account_status: "PENDING_APPROVAL", display_name: "Sahil", permissions: permission })).toBeNull();
  });
});
