import { describe, expect, it, vi } from "vitest";
import { dashboardForIdentity, isPendingApprovalAssociate, pickDashboard } from "../app/lib/dashboard-access";
import { dashboards } from "../app/lib/dashboards";
import {
  checkApprovalStatusFromApi,
  getAdminApprovedAccountMessage,
  getPendingApprovalBannerCopy,
  isAccountActivated,
} from "../app/lib/pending-approval-status";

const pendingPa = {
  account_type: "ASSOCIATE",
  office_role: null,
  associate_rank: "PA",
  account_status: "PENDING_APPROVAL",
};

describe("pending approval dashboard access", () => {
  it("recognizes a pending Associate for the restricted dashboard", () => {
    expect(isPendingApprovalAssociate(pendingPa)).toBe(true);
    expect(pickDashboard(pendingPa)).toBe("pa");
    const config = dashboardForIdentity(dashboards.pa, pendingPa);
    expect(config.user.accountStatus).toBe("Pending Approval");
    expect(config.sidebar.items.map((item) => item.id)).toEqual(["dashboard"]);
    expect(config.permissions.financial).toBe(false);
  });

  it("never unlocks the PA dashboard when account_status is PENDING_APPROVAL even if registration is APPROVED", () => {
    expect(isPendingApprovalAssociate(pendingPa)).toBe(true);
    expect(pickDashboard(pendingPa)).toBe("pa");
    expect(isAccountActivated("PENDING_APPROVAL")).toBe(false);
    expect(isAccountActivated("INVITED")).toBe(false);
    expect(isAccountActivated("ACTIVE")).toBe(true);
    expect(isAccountActivated("RESTRICTED")).toBe(true);
  });

  it("does not classify active or non-Associate accounts as pending Associates", () => {
    expect(isPendingApprovalAssociate({ ...pendingPa, account_status: "ACTIVE" })).toBe(false);
    expect(isPendingApprovalAssociate({ ...pendingPa, account_type: "OFFICE" })).toBe(false);
    expect(pickDashboard({ ...pendingPa, account_status: "ACTIVE" })).toBe("pa");
    expect(pickDashboard({ ...pendingPa, account_status: "RESTRICTED" })).toBe("pa");
    expect(pickDashboard({ ...pendingPa, account_type: "OFFICE", office_role: "ADMIN", associate_rank: null, account_status: "ACTIVE" })).toBe("admin");
    expect(pickDashboard({ ...pendingPa, account_type: "OFFICE", office_role: "SUPER_ADMIN", associate_rank: null, account_status: "ACTIVE" })).toBe("super-admin");
  });
});

describe("pending approval split-state UX helpers", () => {
  it("shows Registration Approved and Account Activation Pending when registration is APPROVED", () => {
    const copy = getPendingApprovalBannerCopy("APPROVED");
    expect(copy.heading).toBe("Registration Approved");
    expect(copy.subheading).toBe("Account Activation Pending");
    expect(copy.badge).toContain("Registration Approved");
    expect(copy.badge).toContain("Account Activation Pending");
  });

  it("shows standard pending approval copy while registration is PENDING", () => {
    const copy = getPendingApprovalBannerCopy("PENDING");
    expect(copy.heading).toBe("Account Pending Approval");
    expect(copy.subheading).toBeNull();
  });

  it("only signals dashboard refresh when /api/v1/me reports ACTIVE or RESTRICTED", async () => {
    const stillPending = await checkApprovalStatusFromApi(
      vi.fn().mockResolvedValue({ account_status: "PENDING_APPROVAL" }),
    );
    expect(stillPending).toEqual({
      shouldRefreshDashboard: false,
      accountStatus: "PENDING_APPROVAL",
    });

    const activated = await checkApprovalStatusFromApi(
      vi.fn().mockResolvedValue({ account_status: "ACTIVE" }),
    );
    expect(activated).toEqual({
      shouldRefreshDashboard: true,
      accountStatus: "ACTIVE",
    });

    const restricted = await checkApprovalStatusFromApi(
      vi.fn().mockResolvedValue({ account_status: "RESTRICTED" }),
    );
    expect(restricted).toEqual({
      shouldRefreshDashboard: true,
      accountStatus: "RESTRICTED",
    });
  });

  it("distinguishes approved registration with PENDING_APPROVAL account in the Admin Approved tab", () => {
    const message = getAdminApprovedAccountMessage("PENDING_APPROVAL");
    expect(message).toContain("Registration is approved");
    expect(message).toContain("PENDING_APPROVAL");
    expect(message).toContain("reconciliation");
  });
});
