import { dashboards } from "../dashboards";
import type { DashboardRole } from "../dashboards/types";
import type { Identity } from "@/src/lib/auth/types";

export type DashboardRouteFailure =
  | "status not allowed"
  | "unmapped office role"
  | "unmapped rank"
  | "unsupported account type";

export function resolveDashboardRole(identity: Identity): {
  role: DashboardRole | null;
  failure: DashboardRouteFailure | null;
} {
  if (!["ACTIVE", "RESTRICTED"].includes(identity.account_status)) {
    return { role: null, failure: "status not allowed" };
  }

  if (identity.account_type === "OFFICE") {
    switch (identity.office_role) {
      case "SUPER_ADMIN": return { role: "super-admin", failure: null };
      case "ADMIN": return { role: "admin", failure: null };
      case "IN_OFFICE_ASSOCIATE": return { role: "in-office", failure: null };
      default: return { role: null, failure: "unmapped office role" };
    }
  }

  if (identity.account_type === "ASSOCIATE") {
    switch (identity.associate_rank) {
      case "PA": return { role: "pa", failure: null };
      case "SPA": return { role: "spa", failure: null };
      case "TM": return { role: "tm", failure: null };
      default: return { role: null, failure: "unmapped rank" };
    }
  }

  if (identity.account_type === "CUSTOMER") {
    return { role: "customer", failure: null };
  }

  return { role: null, failure: "unsupported account type" };
}

export function isDashboardRole(value: unknown): value is DashboardRole {
  return typeof value === "string" && Object.hasOwn(dashboards, value);
}
