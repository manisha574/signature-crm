import { describe, expect, it } from "vitest";
import { dashboards } from "@/app/lib/dashboards";
import { ROLE_PERMISSIONS, PERMISSIONS } from "@/src/config/authorization/authorization";

describe("Bookings dashboard access", () => {
  it.each(["admin", "super-admin"] as const)("routes %s to the shared Bookings page", (role) => {
    const bookings = dashboards[role].sidebar.items.find((item) => item.id === "bookings");
    expect(bookings?.href).toBe("/bookings");
    expect(ROLE_PERMISSIONS[role === "admin" ? "ADMIN" : "SUPER_ADMIN"]).toContain(PERMISSIONS.REGISTRATIONS_VIEW);
  });

  it("keeps the Bookings route configuration shared by both office roles", () => {
    expect(dashboards.admin.sidebar.items.find((item) => item.id === "bookings"))
      .toEqual(dashboards["super-admin"].sidebar.items.find((item) => item.id === "bookings"));
  });
});
