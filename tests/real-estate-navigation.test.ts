import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { readdirSync } from "node:fs";
import { join } from "node:path";

function routeFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return routeFiles(path);
    return entry.isFile() && entry.name === "route.ts" ? [path] : [];
  });
}

describe("real estate navigation", () => {
  it("exposes project, plot, and associate routes for both dashboard roles", () => {
    const admin = readFileSync("app/lib/dashboards/admin.ts", "utf8");
    const superAdmin = readFileSync("app/lib/dashboards/super-admin.ts", "utf8");

    for (const config of [admin, superAdmin]) {
      expect(config).toContain("/admin/projects/add");
      expect(config).toContain("/admin/projects/manage");
      expect(config).toContain("/admin/projects/plots");
      expect(config).toContain("/admin/associates");
    }
  });

  it("uses the existing account status endpoint rather than a financial demo mutation", () => {
    const api = readFileSync("app/lib/api.ts", "utf8");
    expect(api).toContain("/api/v1/accounts/${encodeURIComponent(accountId)}/status");
  });

  it("does not claim project or plot API support that is absent", () => {
    const projectApiRoutes = routeFiles("app/api/v1").filter((path) =>
      path.toLowerCase().includes("project") || path.toLowerCase().includes("plot"),
    );
    expect(projectApiRoutes).toEqual([]);

    const ui = readFileSync("app/components/admin/RealEstateModules.tsx", "utf8");
    expect(ui).toContain("Project and plot APIs are not available");
  });

  it("uses the existing account status permission for associate suspension", () => {
    const route = readFileSync("app/admin/associates/page.tsx", "utf8");
    const api = readFileSync("app/lib/api.ts", "utf8");
    expect(route).toContain("PERMISSIONS.USERS_SUSPEND");
    expect(api).toContain("/api/v1/accounts/${encodeURIComponent(accountId)}/status");
  });
});
