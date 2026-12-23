import { describe, expect, it } from "vitest";
import { dashboards } from "@/app/lib/dashboards";
import { paymentsDashboardAccessForIdentity } from "@/app/lib/admin-payments-access";
import { PAYMENT_SCREENS } from "@/app/lib/payments-navigation";
import { ROLE_PERMISSIONS } from "@/src/config/authorization/authorization";

function officeIdentity(officeRole: "ADMIN" | "SUPER_ADMIN", permissions = ROLE_PERMISSIONS[officeRole]) {
  return {
    id: `${officeRole.toLowerCase()}-account`,
    auth_user_id: `${officeRole.toLowerCase()}-auth`,
    sg_id: null,
    account_type: "OFFICE" as const,
    office_role: officeRole,
    associate_rank: null,
    account_status: "ACTIVE" as const,
    display_name: officeRole,
    mobile: null,
    permissions,
  };
}

describe("Admin Payments module navigation and access", () => {
  it.each(["admin", "super-admin"] as const)("shows all nine Payments routes for %s", (role) => {
    const parent = dashboards[role].sidebar.items.find((item) => item.id === "payments");
    expect(parent).toMatchObject({
      label: "Payments",
      autoExpandOnActive: true,
      highlightActiveChild: true,
    });
    expect(parent?.children?.map((item) => item.label)).toEqual(PAYMENT_SCREENS.map((screen) => screen.label));
    expect(parent?.children?.map((item) => item.href)).toEqual(PAYMENT_SCREENS.map((screen) => screen.href));
  });

  it("only adds the Admin Payments routes to Admin and Super Admin navigation", () => {
    for (const [role, config] of Object.entries(dashboards)) {
      if (role === "admin" || role === "super-admin") continue;
      const links = config.sidebar.items.flatMap((item) => [item.href, ...(item.children ?? []).map((child) => child.href)]);
      expect(links.filter((href) => href?.startsWith("/admin/payments"))).toEqual([]);
    }
  });

  it("allows Admin and Super Admin with payments.view while denying other roles or missing permission", () => {
    expect(paymentsDashboardAccessForIdentity(officeIdentity("ADMIN"))?.role).toBe("admin");
    expect(paymentsDashboardAccessForIdentity(officeIdentity("SUPER_ADMIN"))?.role).toBe("super-admin");
    expect(paymentsDashboardAccessForIdentity(officeIdentity("ADMIN", ROLE_PERMISSIONS.ADMIN.filter((permission) => permission !== "payments.view")))).toBeNull();

    const associate = {
      ...officeIdentity("ADMIN"),
      account_type: "ASSOCIATE" as const,
      office_role: null,
      associate_rank: "PA" as const,
      permissions: ROLE_PERMISSIONS.PA,
    };
    expect(paymentsDashboardAccessForIdentity(associate)).toBeNull();
  });
});
