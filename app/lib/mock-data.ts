export const rankLadder = ["PA", "SPA", "TM", "AGM", "BM", "RBM", "ZBM", "EBP / EP", "CBP / CP"] as const;

export type AssociateRank = (typeof rankLadder)[number];
export type AccountStatus = "Active" | "Inactive" | "Pending Approval";
export type AccountType = "Property Associate" | "Senior Property Advisor" | "Team Manager" | "Office Associate" | "System Admin" | "System Administrator" | "Customer";

export type UserProfile = {
  initials: string;
  name: string;
  accountType: AccountType;
  officeRole: string | null;
  associateRank: AssociateRank | null;
  accountStatus: AccountStatus;
  associateId: string | null;
  upline: string;
};

export type IconName =
  | "home"
  | "customers"
  | "investors"
  | "bookings"
  | "sales"
  | "payments"
  | "commission"
  | "targets"
  | "settings"
  | "logout"
  | "award"
  | "lightning"
  | "userPlus"
  | "layers"
  | "list"
  | "coins"
  | "team"
  | "reports"
  | "hierarchy"
  | "project"
  | "approval"
  | "clock"
  | "check"
  | "close"
  | "arrowRight"
  | "trend"
  | "activity"
  | "hourglass"
  | "checkCircle"
  | "building";

export type StatTone = "customer" | "investor" | "booking" | "sales" | "associate" | "team" | "project" | "commission" | "amber";

export type DashboardStat = {
  label: string;
  value: string | number;
  icon: IconName;
  tone: StatTone;
  formatAsCurrency?: boolean;
  requires?: "financial" | "restrictedAdminFinancials" | "adminFinancialVisibility" | "inOfficeCommission";
};

export type VisibilityCondition = {
  ranks: readonly AssociateRank[];
  statuses: readonly AccountStatus[];
};

export type NavigationItem = {
  label: string;
  icon: IconName;
  href: string;
  visibleWhen: VisibilityCondition;
  children?: NavigationItem[];
};

export type QuickActionTone = "blue" | "purple" | "green" | "amber" | "neutral";

export type QuickAction = {
  label: string;
  secondLine?: string;
  icon: IconName;
  href: string;
  tone: QuickActionTone;
  visibleWhen: VisibilityCondition;
  requires?: "financial" | "restrictedAdminFinancials";
};

export type RankCriterion = {
  label: string;
  achieved: number;
  target: number;
  title?: string;
  description?: string;
  icon?: IconName;
};

export type RankPromotionProgress = {
  fromRank: AssociateRank;
  targetPeriodMonths: number;
  criteria: RankCriterion[];
  showSummary?: boolean;
};

export const STATUS_LABELS = {
  Pending: "Pending",
  Confirmed: "Confirmed",
  Payment: "Payment",
  Upcoming: "Upcoming",
  Active: "Active",
  Approved: "Approved",
  Rejected: "Rejected",
  Received: "Received",
  Cancelled: "Cancelled",
  "Pending Approval": "Pending Approval",
} as const;

export type StatusLabel = keyof typeof STATUS_LABELS;
export type BookingStatus = Extract<StatusLabel, "Pending" | "Confirmed" | "Payment">;

const inrFormatter = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

export function formatCurrency(amount: number) {
  return `₹ ${inrFormatter.format(amount)}`;
}

export type Booking = {
  id: string;
  customer: string;
  project: string;
  plotNumber: string;
  amount: number;
  status: BookingStatus;
};

export type CommissionSummary = {
  approvedTotal: number;
};

export const dashboardCopy = {
  topbar: {
    title: "Dashboard",
    openNavigation: "Open navigation menu",
    closeNavigation: "Close navigation menu",
    notifications: "Notifications",
    userMenu: "Open user menu",
  },
  sidebar: {
    navigation: "Primary navigation",
    logout: "Logout",
  },
  welcome: {
    prefix: "Welcome",
    associateId: "Associate ID",
    upline: "Upline",
  },
  dashboard: {
    statistics: "Dashboard statistics",
    promotionAndActions: "Promotion and quick actions",
    bookingsAndCommission: "Bookings and commission",
  },
  rankProgress: {
    title: "Rank Promotion Progress",
    targetPeriod: "Target Period:",
    months: "Months",
    target: "Target:",
    progress: "Rank promotion progress",
    achieved: "Achieved:",
    remaining: "Remaining:",
  },
  quickActions: {
    title: "Quick Actions",
  },
  bookings: {
    title: "Recent Bookings",
    viewAll: "View All",
    viewAllHref: "#bookings",
    empty: "No bookings yet",
    columns: {
      reference: "#",
      customer: "Customer",
      project: "Project",
      plot: "Plot No.",
      amount: "Amount",
      status: "Status",
    },
  },
  commission: {
    title: "My Commission",
    viewDetails: "View Details",
    viewDetailsHref: "#commission",
    approvedTotal: "Total Commission (Approved)",
  },
} as const;

export const userProfile: UserProfile = {
  initials: "U",
  name: "UAT PA 01",
  accountType: "Property Associate",
  officeRole: null,
  associateRank: "PA",
  accountStatus: "Active",
  associateId: "SD000372",
  upline: "UAT SPA 01",
};

const paActiveVisibility: VisibilityCondition = {
  ranks: ["PA"],
  statuses: ["Active"],
};

export function isVisibleWhen(condition: VisibilityCondition, user: UserProfile) {
  return (user.associateRank === null || condition.ranks.includes(user.associateRank)) && condition.statuses.includes(user.accountStatus);
}

export function formatAccountType(user: UserProfile) {
  if (user.officeRole) return user.officeRole;
  return user.associateRank ? `${user.accountType} (${user.associateRank})` : user.accountType;
}

export function getNextAssociateRank(rank: AssociateRank | null): AssociateRank | null {
  if (!rank) return null;
  const rankIndex = rankLadder.indexOf(rank);
  return rankLadder[rankIndex + 1] ?? null;
}

export const dashboardStats: DashboardStat[] = [
  { label: "My Customers", value: "0", icon: "customers", tone: "customer" },
  { label: "My Investors", value: "0", icon: "investors", tone: "investor" },
  { label: "My Bookings", value: "0", icon: "bookings", tone: "booking" },
  { label: "My Sales Value", value: 0, icon: "sales", tone: "sales", formatAsCurrency: true, requires: "financial" },
];

export const rankPromotionProgress: RankPromotionProgress = {
  fromRank: "PA",
  targetPeriodMonths: 6,
  criteria: [
    { label: "Eligible Property Sales", achieved: 0, target: 10 },
  ],
};

export const recentBookings: Booking[] = [
  { id: "BKG-0107", customer: "Amit Kumar", project: "Eco Vista", plotNumber: "E-014", amount: 1_250_000, status: "Pending" },
  { id: "BKG-0106", customer: "Priya Singh", project: "Signature Greens", plotNumber: "G-021", amount: 1_000_000, status: "Confirmed" },
];

export const commissionSummary: CommissionSummary = {
  approvedTotal: 0,
};

export const quickActions: QuickAction[] = [
  { label: "Add Customer", icon: "userPlus", href: "#add-customer", tone: "blue", visibleWhen: paActiveVisibility },
  { label: "Add Investor", icon: "layers", href: "#add-investor", tone: "purple", visibleWhen: paActiveVisibility },
  { label: "Add Booking", icon: "bookings", href: "#add-booking", tone: "green", visibleWhen: paActiveVisibility },
  { label: "Collect Payment", icon: "sales", href: "#collect-payment", tone: "amber", visibleWhen: paActiveVisibility, requires: "financial" },
];

export const navigationItems: NavigationItem[] = [
  { label: "Dashboard", icon: "home", href: "/", visibleWhen: paActiveVisibility },
  { label: "Customers", icon: "customers", href: "#customers", visibleWhen: paActiveVisibility },
  { label: "Investors", icon: "investors", href: "#investors", visibleWhen: paActiveVisibility },
  { label: "Bookings", icon: "bookings", href: "#bookings", visibleWhen: paActiveVisibility },
  {
    label: "Payments",
    icon: "payments",
    href: "#payments",
    visibleWhen: paActiveVisibility,
    children: [
      { label: "Collect Payment", icon: "payments", href: "#collect-payment", visibleWhen: paActiveVisibility },
      { label: "Payment Receipts", icon: "payments", href: "#payment-receipts", visibleWhen: paActiveVisibility },
      { label: "EMI Management", icon: "payments", href: "#emi-management", visibleWhen: paActiveVisibility },
    ],
  },
  { label: "My Commission", icon: "commission", href: "#commission", visibleWhen: paActiveVisibility },
  { label: "My Targets", icon: "targets", href: "#targets", visibleWhen: paActiveVisibility },
  { label: "Profile & Settings", icon: "settings", href: "#settings", visibleWhen: paActiveVisibility },
];
