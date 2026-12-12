import { dashboards } from "./dashboards";
import type { DashboardConfig } from "./dashboards/types";
import { ASSOCIATE_RANKS, PERMISSIONS } from "@/src/config/authorization/authorization";

export type DashboardKey = keyof typeof dashboards;

export type AccountIdentity = {
  account_type: string;
  office_role?: string | null;
  associate_rank?: string | null;
  account_status: string;
  display_name?: string | null;
  sg_id?: string | null;
};

export type JoiningLinkSponsorIdentity = AccountIdentity & { permissions: readonly string[] };

export function joiningLinkSponsorForIdentity(identity: JoiningLinkSponsorIdentity): { name: string; rank: string } | null {
  if (!identity.permissions.includes(PERMISSIONS.ASSOCIATES_CREATE) || !["ACTIVE", "RESTRICTED"].includes(identity.account_status)) return null;
  const name = identity.display_name?.trim();
  if (!name) return null;

  if (identity.account_type === "ASSOCIATE" && identity.associate_rank) {
    return { name, rank: identity.associate_rank };
  }
  if (identity.account_type === "OFFICE" && ["ADMIN", "SUPER_ADMIN", "IN_OFFICE_ASSOCIATE"].includes(identity.office_role ?? "")) {
    const roleLabels: Record<string, string> = { ADMIN: "Admin", SUPER_ADMIN: "Super Admin", IN_OFFICE_ASSOCIATE: "In-Office Associate" };
    return { name, rank: roleLabels[identity.office_role!] };
  }
  return null;
}

export function isPendingAssociate(identity: AccountIdentity): boolean {
  return identity.account_type === "ASSOCIATE" && identity.account_status === "PENDING_APPROVAL";
}

export function isInOfficeAssociateDashboardUnderDevelopment(identity: AccountIdentity): boolean {
  return identity.account_type === "OFFICE"
    && identity.office_role === "IN_OFFICE_ASSOCIATE"
    && ["ACTIVE", "RESTRICTED", "PENDING_APPROVAL"].includes(identity.account_status);
}

// Alias used by the pending-approval status components introduced on dev.
export const isPendingApprovalAssociate = isPendingAssociate;

// Only PA has a dedicated rank dashboard component. SPA/TM configs are sample
// layouts; all other recognized Associate ranks should wait for their own UI.
export function isAssociateDashboardUnderDevelopment(identity: AccountIdentity): boolean {
  const rank = identity.associate_rank;
  return identity.account_type === "ASSOCIATE"
    && Boolean(rank)
    && rank !== ASSOCIATE_RANKS.PA
    && Object.values(ASSOCIATE_RANKS).includes(rank as (typeof ASSOCIATE_RANKS)[keyof typeof ASSOCIATE_RANKS])
    && ["ACTIVE", "RESTRICTED", "PENDING_APPROVAL"].includes(identity.account_status);
}

// Pending access is limited to Associate dashboard viewing. Backend authorization
// independently enforces the dashboard.view-only permission set.
export const ALLOWED_STATUSES = ["ACTIVE", "RESTRICTED"] as const;

// Returns null when no dashboard exists for the account. Never default to PA.
export function pickDashboard(identity: AccountIdentity): DashboardKey | null {
  if (!ALLOWED_STATUSES.includes(identity.account_status as (typeof ALLOWED_STATUSES)[number]) && !isPendingAssociate(identity)) return null;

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

export function canAccessPaWorkspace(identity: AccountIdentity): boolean {
  return ALLOWED_STATUSES.includes(identity.account_status as (typeof ALLOWED_STATUSES)[number])
    && pickDashboard(identity) === "pa";
}

export function dashboardForIdentity(config: DashboardConfig, identity: AccountIdentity): DashboardConfig {
  const paConfig = identity.account_type === "ASSOCIATE" && identity.associate_rank === "PA"
    ? (() => {
        const name = identity.display_name?.trim() || config.user.name;
        const associateId = identity.sg_id ?? null;
        return {
          ...config,
          user: {
            ...config.user,
            initials: name.slice(0, 1).toUpperCase() || config.user.initials,
            name,
            associateRank: "PA" as const,
            associateId,
            accountStatus: identity.account_status === "PENDING_APPROVAL" ? "Pending Approval" as const : "Active" as const,
          },
          welcome: {
            ...config.welcome,
            details: config.welcome.details.map((detail) => detail.label === "Associate ID"
              ? { ...detail, value: associateId ?? "Not assigned" }
              : detail),
          },
        };
      })()
    : config;
  if (!isPendingAssociate(identity)) return paConfig;

  const name = identity.display_name?.trim() || "Associate";
  const associateId = identity.sg_id ?? null;

  return {
    ...paConfig,
    user: {
      ...paConfig.user,
      initials: name.slice(0, 1).toUpperCase() || paConfig.user.initials,
      name,
      accountStatus: "Pending Approval",
      associateId,
      upline: "",
    },
    welcome: {
      ...paConfig.welcome,
      details: paConfig.welcome.details
        .filter((detail) => detail.label !== "Upline")
        .map((detail) => detail.label === "Associate ID"
          ? { ...detail, value: associateId ?? "Not assigned" }
          : detail),
    },
    sidebar: {
      ...config.sidebar,
      items: config.sidebar.items.filter((item) => item.id === "dashboard"),
    },
    topbar: { ...config.topbar, actions: [] },
    permissions: {
      financial: false,
      restrictedAdminFinancials: false,
      adminFinancialVisibility: false,
      inOfficeCommission: false,
      inOfficeAssociateCreation: false,
    },
  };
}
