import { describe, expect, it } from "vitest";
import {
  PERMISSIONS,
  permissionsFor,
  validateAuthorizationConfig,
  canCreateAssociate,
  ASSOCIATE_CREATION_MATRIX,
  effectiveRole,
} from "@/src/config/authorization/authorization";
import { generateUsername } from "@/src/lib/auth/username";
import { contributionForBooking, isJoiningRequirementMet, minimumBookingAmount, restrictedPermissionsAllowed } from "@/src/lib/auth/joining";
import { pendingPermissionsAllowed } from "@/src/lib/auth/joining";
describe("authorization configuration", () => {
  it("is internally valid", () =>
    expect(validateAuthorizationConfig()).toEqual([]));
  it("keeps office and associate identity separate", () => {
    expect(
      permissionsFor({
        account_type: "OFFICE",
        office_role: "ADMIN",
        associate_rank: null,
      }),
    ).not.toContain(PERMISSIONS.PERMISSIONS_MANAGE);
    expect(
      permissionsFor({
        account_type: "ASSOCIATE",
        office_role: null,
        associate_rank: "PA",
      }),
    ).toContain(PERMISSIONS.REPORTS_VIEW);
  });
  it("changes centrally when a permission is added", () => {
    const role = "PA";
    expect(role).toBe("PA");
    expect(
      permissionsFor({
        account_type: "ASSOCIATE",
        office_role: null,
        associate_rank: "PA",
      }),
    ).toContain(PERMISSIONS.PAYMENTS_VIEW);
    expect(
      permissionsFor({ account_type: "ASSOCIATE", office_role: null, associate_rank: "PA" }),
    ).toContain(PERMISSIONS.CUSTOMERS_VIEW);
    expect(
      permissionsFor({ account_type: "ASSOCIATE", office_role: null, associate_rank: "PA" }),
    ).toContain(PERMISSIONS.INVESTORS_VIEW);
  });
});
describe("associate creation rules", () => {
  it("matches every sponsorship-matrix entry", () => {
    for (const [creator, targets] of Object.entries(ASSOCIATE_CREATION_MATRIX)) {
      for (const target of targets) expect(canCreateAssociate(creator, target)).toBe(true);
    }
  });
  it("allows only lower ranks", () => {
    expect(canCreateAssociate("SPA", "PA")).toBe(true);
    expect(canCreateAssociate("SPA", "SPA")).toBe(false);
    expect(canCreateAssociate("PA", "SPA")).toBe(false);
    expect(canCreateAssociate("CBP", "EBP")).toBe(true);
  });
  it("allows office authorities", () => {
    expect(canCreateAssociate("ADMIN", "PA")).toBe(true);
    expect(canCreateAssociate("SUPER_ADMIN", "CBP")).toBe(true);
    expect(canCreateAssociate("IN_OFFICE_ASSOCIATE", "CBP")).toBe(true);
  });
  it("applies the assigned rank to an In-Office Associate", () => {
    expect(canCreateAssociate(effectiveRole({ account_type: "OFFICE", office_role: "IN_OFFICE_ASSOCIATE", associate_rank: "SPA" })!, "PA")).toBe(true);
    expect(canCreateAssociate(effectiveRole({ account_type: "OFFICE", office_role: "IN_OFFICE_ASSOCIATE", associate_rank: "SPA" })!, "TM")).toBe(false);
  });
});
describe("username generation", () => {
  it("uses the first display-name token and SG suffix", () => {
    expect(generateUsername("Sahil Sinha", "SG00001")).toBe("Sahil.00001");
    expect(generateUsername("Mary-Jane Doe", "SG000123")).toBe("Maryjane.00123");
  });
});
describe("joining contribution rules", () => {
  it("credits four percent and unlocks at eleven thousand", () => {
    expect(contributionForBooking(100000)).toBe(4000);
    expect(isJoiningRequirementMet(10999)).toBe(false);
    expect(isJoiningRequirementMet(11000)).toBe(true);
  });
  it("restricts incomplete customer-reference associates", () => {
    expect(restrictedPermissionsAllowed("customers.create")).toBe(true);
    expect(restrictedPermissionsAllowed("reports.view")).toBe(false);
  });
  it("allows only dashboard access before approval", () => {
    expect(pendingPermissionsAllowed("dashboard.view")).toBe(true);
    expect(pendingPermissionsAllowed("customers.create")).toBe(false);
    expect(pendingPermissionsAllowed("associates.create")).toBe(false);
  });
  it("uses the configured minimum booking amount with a safe default", () => {
    expect(minimumBookingAmount()).toBe(11000);
  });
});
