import type {
  Booking,
  CommissionSummary,
  DashboardStat,
  IconName,
  QuickAction,
  RankPromotionProgress,
  StatusLabel,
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
  autoExpandOnActive?: boolean;
  highlightActiveChild?: boolean;
  requires?: keyof DashboardPermissions;
  children?: SidebarChild[];
};

export type TopbarAction = {
  label: string;
  icon: IconName;
  tone?: "primary" | "green";
  secondLine?: string;
  href?: string;
};

export type DashboardPermission = keyof DashboardPermissions;

export type DashboardPermissions = {
  financial: boolean;
  restrictedAdminFinancials: boolean;
  adminFinancialVisibility: boolean;
  inOfficeCommission: boolean;
  inOfficeAssociateCreation: boolean;
};

export type TeamOverviewRow = {
  role: string;
  total: number;
  active: number;
  totalSales: number;
  bookings: number;
};

export type ActivityItem = { icon: IconName; text: string; amount?: number; suffix?: string; status: import("../mock-data").StatusLabel; timestamp: string };
export type SalesPoint = { label: string; value: number };
export type ProjectTile = { label: string; value: number; icon: IconName; tone: "blue" | "green" | "amber" | "red" };
export type StatTile = { label: string; value: number; icon: IconName; tone: "blue" | "green" | "purple" | "amber" | "red" };
export type TableEntry = { id: string; label: string; value: number };
export type CustomerDashboardData = {
  booking: { id: string; project: string; plotNumber: string; plotSize: string; bookingDate: string; totalAmount: number; status: StatusLabel };
  payment: { totalAmount: number; paidAmount: number; balanceAmount: number };
  actions: { label: string; icon: IconName; href: string; tone: "blue" | "purple" | "green" | "amber" }[];
  schedule: { number: number; dueDate: string; amount: number; status: StatusLabel }[];
  project: { name: string; location: string; type: string; imageSrc?: string; imageAlt?: string };
};

export type DashboardSection =
  | { type: "rankProgress"; title: string; icon: IconName; row: string; progress: RankPromotionProgress; requires?: keyof DashboardPermissions }
  | { type: "quickActions"; title: string; icon: IconName; row: string; actions: QuickAction[]; requires?: keyof DashboardPermissions }
  | { type: "recentBookings"; title: string; icon: IconName; row: string; bookings: Booking[]; numbered?: boolean; requires?: keyof DashboardPermissions }
  | { type: "commission"; title: string; icon: IconName; row: string; commission: CommissionSummary; requires?: keyof DashboardPermissions }
  | { type: "teamOverview"; title: string; icon: IconName; row: string; rows: TeamOverviewRow[]; requires?: keyof DashboardPermissions }
  | { type: "myTeam"; title: string; icon: IconName; row: string; groups: { title: string; count: number; href: string }[]; requires?: keyof DashboardPermissions }
  | { type: "approvals"; title: string; icon: IconName; row: string; counts: { pending: number; approved: number; rejected: number }; href?: string; requires?: keyof DashboardPermissions }
  | { type: "quickActionPanel"; title: string; icon: IconName; row: string; actions: QuickAction[]; columns?: 2 | 4 | 5; requires?: keyof DashboardPermissions }
  | { type: "salesChart"; title: string; icon: IconName; row: string; points: SalesPoint[]; thisMonth: number; lastMonth: number; periodLabel: string; summary: string; requires?: keyof DashboardPermissions }
  | { type: "projectOverview"; title: string; icon: IconName; row: string; tiles: ProjectTile[]; href?: string; requires?: keyof DashboardPermissions }
  | { type: "activities"; title: string; icon: IconName; row: string; items: ActivityItem[]; href?: string; showStatusPills?: boolean; requires?: keyof DashboardPermissions }
  | { type: "hierarchyCounts"; title: string; icon: IconName; row: string; left: TableEntry[]; right: TableEntry[]; href?: string; requires?: keyof DashboardPermissions }
  | { type: "officeOverview"; title: string; icon: IconName; row: string; tiles: StatTile[]; requires?: keyof DashboardPermissions }
  | { type: "associateCreation"; title: string; icon: IconName; row: string; description: string; ranks: readonly string[]; requires?: keyof DashboardPermissions }
  | { type: "teamHierarchy"; title: string; icon: IconName; row: string; links: { label: string; href: string }[]; requires?: keyof DashboardPermissions }
  | { type: "salesProgress"; title: string; icon: IconName; row: string; target: number; achieved: number; requires?: keyof DashboardPermissions }
  | { type: "customerDashboard"; title: string; row: string; data: CustomerDashboardData; requires?: keyof DashboardPermissions };

export type DashboardConfig = {
  role: DashboardRole;
  user: UserProfile;
  welcome: { subtitle: string; details: { label: string; value: string }[] };
  sidebar: { navigationLabel: string; logoutLabel: string; items: SidebarItem[]; showChildBullets?: boolean };
  topbar: { title: string; badge?: string; actions: TopbarAction[]; notificationsLabel: string; userMenuLabel: string };
  stats: DashboardStat[];
  sections: DashboardSection[];
  rowOrder?: Record<string, DashboardSection["type"][]>;
  rowColumns?: Record<string, string>;
  permissions: DashboardPermissions;
};
