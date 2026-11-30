import type {
  Booking,
  CommissionSummary,
  DashboardStat,
  IconName,
  QuickAction,
  RankPromotionProgress,
  UserProfile,
} from "../mock-data";

export type DashboardRole = "pa" | "spa" | "tm" | "in-office" | "admin" | "super-admin" | "customer";

export type SidebarChild = {
  id: string;
  label: string;
  href: string;
  icon?: IconName;
  requires?: keyof DashboardPermissions;
};

export type SidebarItem = {
  id: string;
  label: string;
  href?: string;
  icon: IconName;
  defaultExpanded?: boolean;
  requires?: keyof DashboardPermissions;
  children?: SidebarChild[];
};

export type TopbarAction = {
  label: string;
  icon: IconName;
  tone?: "primary" | "green";
  secondLine?: string;
};

export type DashboardPermissions = {
  financial: boolean;
  restrictedAdminFinancials: boolean;
};

export type TeamOverviewRow = {
  role: string;
  total: number;
  active: number;
  totalSales: number;
  bookings: number;
};

export type DashboardSection =
  | { type: "rankProgress"; title: string; icon: IconName; row: string; progress: RankPromotionProgress; requires?: keyof DashboardPermissions }
  | { type: "quickActions"; title: string; icon: IconName; row: string; actions: QuickAction[]; requires?: keyof DashboardPermissions }
  | { type: "recentBookings"; title: string; icon: IconName; row: string; bookings: Booking[]; requires?: keyof DashboardPermissions }
  | { type: "commission"; title: string; icon: IconName; row: string; commission: CommissionSummary; requires?: keyof DashboardPermissions }
  | { type: "teamOverview"; title: string; icon: IconName; row: string; rows: TeamOverviewRow[]; requires?: keyof DashboardPermissions }
  | { type: "myTeam"; title: string; icon: IconName; row: string; groups: { title: string; count: number; href: string }[]; requires?: keyof DashboardPermissions };

export type DashboardConfig = {
  role: DashboardRole;
  user: UserProfile;
  welcome: { subtitle: string; details: { label: string; value: string }[] };
  sidebar: { navigationLabel: string; logoutLabel: string; items: SidebarItem[] };
  topbar: { title: string; actions: TopbarAction[]; notificationsLabel: string; userMenuLabel: string };
  stats: DashboardStat[];
  sections: DashboardSection[];
  permissions: DashboardPermissions;
};
