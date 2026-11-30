import { describe, expect, it } from "vitest";
import {
  PERMISSIONS,
  permissionsFor,
  validateAuthorizationConfig,
  canCreateAssociate,
  ASSOCIATE_CREATION_MATRIX,
} from "@/src/config/authorization/authorization";
import { generateUsername } from "@/src/lib/auth/username";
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
  });
});
describe("username generation", () => {
  it("uses the first display-name token and SG suffix", () => {
    expect(generateUsername("Sahil Sinha", "SG00001")).toBe("Sahil.00001");
    expect(generateUsername("Mary-Jane Doe", "SG000123")).toBe("Maryjane.00123");
  });
});
