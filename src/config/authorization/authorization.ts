export const ACCOUNT_TYPES = {
  OFFICE: "OFFICE",
  ASSOCIATE: "ASSOCIATE",
  CUSTOMER: "CUSTOMER",
  INVESTOR: "INVESTOR",
} as const;
export type AccountType = (typeof ACCOUNT_TYPES)[keyof typeof ACCOUNT_TYPES];

export const OFFICE_ROLES = {
  SUPER_ADMIN: "SUPER_ADMIN",
  ADMIN: "ADMIN",
  IN_OFFICE_ASSOCIATE: "IN_OFFICE_ASSOCIATE",
} as const;
export type OfficeRole = (typeof OFFICE_ROLES)[keyof typeof OFFICE_ROLES];
export const ASSOCIATE_RANKS = {
  PA: "PA",
  SPA: "SPA",
  TM: "TM",
  AGM: "AGM",
  BM: "BM",
  RBM: "RBM",
  ZBM: "ZBM",
  EBP: "EBP",
  CBP: "CBP",
} as const;
export type AssociateRank =
  (typeof ASSOCIATE_RANKS)[keyof typeof ASSOCIATE_RANKS];
export const ACCOUNT_STATUSES = {
  PENDING_APPROVAL: "PENDING_APPROVAL",
  INVITED: "INVITED",
  ACTIVE: "ACTIVE",
  RESTRICTED: "RESTRICTED",
  REJECTED: "REJECTED",
  SUSPENDED: "SUSPENDED",
  DISABLED: "DISABLED",
} as const;
export type AccountStatus =
  (typeof ACCOUNT_STATUSES)[keyof typeof ACCOUNT_STATUSES];

export const PERMISSIONS = {
  DASHBOARD_VIEW: "dashboard.view",
  USERS_VIEW: "users.view",
  USERS_CREATE: "users.create",
  USERS_SUSPEND: "users.suspend",
  ASSOCIATES_VIEW: "associates.view",
  ASSOCIATES_CREATE: "associates.create",
  ASSOCIATES_VIEW_DOWNLINE: "associates.view_downline",
  ASSOCIATES_VIEW_PARENT: "associates.view_parent",
  REGISTRATIONS_VIEW: "registrations.view",
  REGISTRATIONS_APPROVE: "registrations.approve",
  REGISTRATIONS_REJECT: "registrations.reject",
  CUSTOMERS_VIEW: "customers.view",
  CUSTOMERS_CREATE: "customers.create",
  INVESTORS_VIEW: "investors.view",
  INVESTORS_CREATE: "investors.create",
  AUDIT_VIEW: "audit.view",
  PERMISSIONS_MANAGE: "permissions.manage",
  REPORTS_VIEW: "reports.view",
  PAYMENTS_VIEW: "payments.view",
  COMMISSIONS_VIEW: "commissions.view",
} as const;
export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];
const all = Object.values(PERMISSIONS);
export const ROLE_PERMISSIONS: Record<string, readonly Permission[]> = {
  SUPER_ADMIN: all,
  ADMIN: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.USERS_VIEW,
    PERMISSIONS.USERS_CREATE,
    PERMISSIONS.ASSOCIATES_VIEW,
    PERMISSIONS.ASSOCIATES_CREATE,
    PERMISSIONS.REGISTRATIONS_VIEW,
    PERMISSIONS.REGISTRATIONS_APPROVE,
    PERMISSIONS.REGISTRATIONS_REJECT,
    PERMISSIONS.CUSTOMERS_VIEW,
    PERMISSIONS.CUSTOMERS_CREATE,
    PERMISSIONS.INVESTORS_VIEW,
    PERMISSIONS.INVESTORS_CREATE,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.PAYMENTS_VIEW,
  ],
  IN_OFFICE_ASSOCIATE: [PERMISSIONS.DASHBOARD_VIEW],
  PA: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.ASSOCIATES_VIEW_DOWNLINE,
    PERMISSIONS.ASSOCIATES_VIEW_PARENT,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.PAYMENTS_VIEW,
    PERMISSIONS.CUSTOMERS_CREATE,
    PERMISSIONS.INVESTORS_CREATE,
  ],
  SPA: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.ASSOCIATES_VIEW_DOWNLINE,
    PERMISSIONS.ASSOCIATES_VIEW_PARENT,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.PAYMENTS_VIEW,
    PERMISSIONS.CUSTOMERS_CREATE,
    PERMISSIONS.INVESTORS_CREATE,
    PERMISSIONS.ASSOCIATES_CREATE,
  ],
  TM: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.ASSOCIATES_VIEW_DOWNLINE,
    PERMISSIONS.ASSOCIATES_VIEW_PARENT,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.PAYMENTS_VIEW,
    PERMISSIONS.CUSTOMERS_CREATE,
    PERMISSIONS.INVESTORS_CREATE,
    PERMISSIONS.ASSOCIATES_CREATE,
  ],
  AGM: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.ASSOCIATES_VIEW_DOWNLINE,
    PERMISSIONS.ASSOCIATES_VIEW_PARENT,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.PAYMENTS_VIEW,
    PERMISSIONS.CUSTOMERS_CREATE,
    PERMISSIONS.INVESTORS_CREATE,
    PERMISSIONS.ASSOCIATES_CREATE,
  ],
  BM: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.ASSOCIATES_VIEW_DOWNLINE,
    PERMISSIONS.ASSOCIATES_VIEW_PARENT,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.PAYMENTS_VIEW,
    PERMISSIONS.CUSTOMERS_CREATE,
    PERMISSIONS.INVESTORS_CREATE,
    PERMISSIONS.ASSOCIATES_CREATE,
  ],
  RBM: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.ASSOCIATES_VIEW_DOWNLINE,
    PERMISSIONS.ASSOCIATES_VIEW_PARENT,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.PAYMENTS_VIEW,
    PERMISSIONS.CUSTOMERS_CREATE,
    PERMISSIONS.INVESTORS_CREATE,
    PERMISSIONS.ASSOCIATES_CREATE,
  ],
  ZBM: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.ASSOCIATES_VIEW_DOWNLINE,
    PERMISSIONS.ASSOCIATES_VIEW_PARENT,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.PAYMENTS_VIEW,
    PERMISSIONS.CUSTOMERS_CREATE,
    PERMISSIONS.INVESTORS_CREATE,
    PERMISSIONS.ASSOCIATES_CREATE,
  ],
  EBP: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.ASSOCIATES_VIEW_DOWNLINE,
    PERMISSIONS.ASSOCIATES_VIEW_PARENT,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.PAYMENTS_VIEW,
    PERMISSIONS.CUSTOMERS_CREATE,
    PERMISSIONS.INVESTORS_CREATE,
    PERMISSIONS.ASSOCIATES_CREATE,
  ],
  CBP: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.ASSOCIATES_VIEW_DOWNLINE,
    PERMISSIONS.ASSOCIATES_VIEW_PARENT,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.PAYMENTS_VIEW,
    PERMISSIONS.CUSTOMERS_CREATE,
    PERMISSIONS.INVESTORS_CREATE,
    PERMISSIONS.ASSOCIATES_CREATE,
  ],
  CUSTOMER: [PERMISSIONS.DASHBOARD_VIEW],
  INVESTOR: [PERMISSIONS.DASHBOARD_VIEW],
};
export const PAGE_REGISTRY = [
  {
    key: "dashboard",
    displayName: "Dashboard",
    path: "/dashboard",
    permission: PERMISSIONS.DASHBOARD_VIEW,
    enabled: true,
    navigation: true,
  },
] as const;
export const API_PERMISSION_REGISTRY = {
  "GET:/api/v1/me": PERMISSIONS.DASHBOARD_VIEW,
  "GET:/api/v1/permissions": PERMISSIONS.DASHBOARD_VIEW,
  "GET:/api/v1/audit-logs": PERMISSIONS.AUDIT_VIEW,
} as const;
export const ASSOCIATE_CREATION_MATRIX: Record<AssociateRank, readonly AssociateRank[]> = { PA: [], SPA: ["PA"], TM: ["PA", "SPA"], AGM: ["PA", "SPA", "TM"], BM: ["PA", "SPA", "TM", "AGM"], RBM: ["PA", "SPA", "TM", "AGM", "BM"], ZBM: ["PA", "SPA", "TM", "AGM", "BM", "RBM"], EBP: ["PA", "SPA", "TM", "AGM", "BM", "RBM", "ZBM"], CBP: ["PA", "SPA", "TM", "AGM", "BM", "RBM", "ZBM", "EBP"] };
export function canCreateAssociate(creator: string, target: AssociateRank): boolean { return creator in ASSOCIATE_CREATION_MATRIX ? ASSOCIATE_CREATION_MATRIX[creator as AssociateRank].includes(target) : creator === "ADMIN" || creator === "SUPER_ADMIN"; }
export function effectiveRole(account: {
  account_type: AccountType;
  office_role: OfficeRole | null;
  associate_rank: AssociateRank | null;
}): string | null {
  return account.account_type === "OFFICE"
    ? account.office_role
    : account.account_type === "ASSOCIATE"
      ? account.associate_rank
      : account.account_type;
}
export function permissionsFor(account: {
  account_type: AccountType;
  office_role: OfficeRole | null;
  associate_rank: AssociateRank | null;
}): readonly Permission[] {
  const role = effectiveRole(account);
  return role ? (ROLE_PERMISSIONS[role] ?? []) : [];
}
export function validateAuthorizationConfig(): string[] {
  const known = new Set(all);
  const errors: string[] = [];
  for (const [role, permissions] of Object.entries(ROLE_PERMISSIONS))
    for (const permission of permissions)
      if (!known.has(permission))
        errors.push(`${role} references unknown permission ${permission}`);
  return errors;
}
