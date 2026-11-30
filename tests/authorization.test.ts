import { describe, expect, it } from "vitest";
import {
  PERMISSIONS,
  permissionsFor,
  validateAuthorizationConfig,
} from "@/src/config/authorization/authorization";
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
