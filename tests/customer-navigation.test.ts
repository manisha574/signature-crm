import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

describe("customer management navigation", () => {
  it("links both role dashboards to the shared customer route", () => {
    const admin = readFileSync("app/lib/dashboards/admin.ts", "utf8");
    const superAdmin = readFileSync("app/lib/dashboards/super-admin.ts", "utf8");
    expect(admin).toContain("/admin/customers");
    expect(superAdmin).toContain("/admin/customers");
  });

  it("uses customer view authorization and existing customer endpoints", () => {
    const access = readFileSync("app/lib/customer-access.ts", "utf8");
    const api = readFileSync("app/lib/api.ts", "utf8");
    expect(access).toContain("PERMISSIONS.CUSTOMERS_VIEW");
    expect(api).toContain("/api/v1/customers");
    expect(api).toContain("/api/v1/customer-bookings");
    expect(api).toContain("/api/v1/accounts/${encodeURIComponent(accountId)}");
  });

  it("passes the existing registration-view permission to pending booking integration", () => {
    const route = readFileSync("app/admin/customers/page.tsx", "utf8");
    expect(route).toContain("PERMISSIONS.REGISTRATIONS_VIEW");
  });
});
