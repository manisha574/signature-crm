import type { AccountType, AssociateRank, UserProfile } from "../mock-data";
import type { DashboardConfig, DashboardRole, SidebarItem, TopbarAction } from "./types";

export function createRoleScaffold(options: {
  role: DashboardRole;
  name: string;
  initials: string;
  accountType: AccountType;
  officeRole: string | null;
  associateRank: AssociateRank | null;
  associateId: string | null;
  welcomeSubtitle: string;
  welcomeDetails: { label: string; value: string }[];
  sidebarItems: SidebarItem[];
  topbarActions?: TopbarAction[];
  financial?: boolean;
  restrictedAdminFinancials?: boolean;
  adminFinancialVisibility?: boolean;
  inOfficeCommission?: boolean;
  inOfficeAssociateCreation?: boolean;
  badge?: string;
  showChildBullets?: boolean;
  rowOrder?: DashboardConfig["rowOrder"];
  rowColumns?: DashboardConfig["rowColumns"];
}): DashboardConfig {
  const user: UserProfile = {
    name: options.name,
    initials: options.initials,
    accountType: options.accountType,
    officeRole: options.officeRole,
    associateRank: options.associateRank,
    accountStatus: "Active",
    associateId: options.associateId,
    upline: "",
  };

  return {
    role: options.role,
    user,
    welcome: { subtitle: options.welcomeSubtitle, details: options.welcomeDetails },
    sidebar: { navigationLabel: "Primary navigation", logoutLabel: "Logout", items: options.sidebarItems, showChildBullets: options.showChildBullets ?? false },
    topbar: { title: options.role === "in-office" ? "In-Office Associate Dashboard" : options.role === "customer" ? "Customer Dashboard" : "Dashboard", badge: options.badge, actions: options.topbarActions ?? [], notificationsLabel: "Notifications", userMenuLabel: "Open user menu" },
    stats: [],
    sections: [],
    rowOrder: options.rowOrder,
    rowColumns: options.rowColumns,
    permissions: {
      financial: options.financial ?? false,
      restrictedAdminFinancials: options.restrictedAdminFinancials ?? false,
      adminFinancialVisibility: options.adminFinancialVisibility ?? false,
      inOfficeCommission: options.inOfficeCommission ?? false,
      inOfficeAssociateCreation: options.inOfficeAssociateCreation ?? false,
    },
  };
}
