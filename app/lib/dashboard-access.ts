import { dashboards } from "./dashboards";

export type DashboardKey = keyof typeof dashboards;

export type AccountIdentity = {
  account_type: string;
  office_role?: string | null;
  associate_rank?: string | null;
  account_status: string;
};

export function isPendingApprovalAssociate(identity: AccountIdentity): boolean {
  return identity.account_type === "ASSOCIATE" && identity.account_status === "PENDING_APPROVAL";
}

// Statuses allowed into the app. Everything else gets the "No access" page.
// The backend still enforces permissions; this is presentation only.
export const ALLOWED_STATUSES = ["ACTIVE", "RESTRICTED"];

// Returns null when no dashboard exists for the account. Never default to PA.
export function pickDashboard(identity: AccountIdentity): DashboardKey | null {
  if (!ALLOWED_STATUSES.includes(identity.account_status)) return null;

  if (identity.account_type === "OFFICE") {
    switch (identity.office_role) {
      case "SUPER_ADMIN":
        return "super-admin";
      case "ADMIN":
        return "admin";
      case "IN_OFFICE_ASSOCIATE":
        return "in-office";
      default:
        return null;
    }
  }

  if (identity.account_type === "ASSOCIATE") {
    switch (identity.associate_rank) {
      case "PA":
        return "pa";
      case "SPA":
        return "spa";
      case "TM":
        return "tm";
      default:
        return null; // AGM, BM... have no dashboard yet
    }
  }

  if (identity.account_type === "CUSTOMER") return "customer";
  return null;
}
