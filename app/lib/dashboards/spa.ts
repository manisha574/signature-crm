import type { Booking, CommissionSummary, DashboardStat, QuickAction, RankPromotionProgress, UserProfile } from "../mock-data";
import type { DashboardConfig } from "./types";

const user: UserProfile = {
  initials: "U",
  name: "UAT SPA 01",
  accountType: "Senior Property Advisor",
  officeRole: null,
  associateRank: "SPA",
  accountStatus: "Active",
  associateId: "SD000372",
  upline: "UAT TM 01",
};

const stats: DashboardStat[] = [
  { label: "My PAs", value: "5", icon: "team", tone: "associate" },
  { label: "My Customers", value: "28", icon: "customers", tone: "customer" },
  { label: "My Investors", value: "3", icon: "layers", tone: "investor" },
  { label: "My Bookings", value: "14", icon: "bookings", tone: "booking" },
  { label: "My Sales Value", value: 7_250_000, icon: "sales", tone: "sales", formatAsCurrency: true, requires: "financial" },
];

const promotion: RankPromotionProgress = {
  fromRank: "SPA",
  targetPeriodMonths: 6,
  criteria: [
    { title: "Team Requirement", label: "Active PAs", description: "5 Active PAs", achieved: 5, target: 5, icon: "team" },
    { title: "Sales Requirement", label: "Eligible Property Sales", description: "50 Eligible Property Sales", achieved: 28, target: 50, icon: "targets" },
  ],
  showSummary: true,
};

const actions: QuickAction[] = [
  { label: "Add Associate", secondLine: "Create PA", icon: "userPlus", href: "/associates/new", tone: "blue", visibleWhen: { ranks: ["SPA"], statuses: ["Active"] } },
  { label: "Add Customer", icon: "customers", href: "#add-customer", tone: "green", visibleWhen: { ranks: ["SPA"], statuses: ["Active"] } },
  { label: "Add Booking", icon: "bookings", href: "#add-booking", tone: "purple", visibleWhen: { ranks: ["SPA"], statuses: ["Active"] } },
  { label: "Collect Payment", icon: "sales", href: "#collect-payment", tone: "amber", visibleWhen: { ranks: ["SPA"], statuses: ["Active"] }, requires: "financial" },
];

const bookings: Booking[] = [
  { id: "BKG-0142", customer: "Amit Kumar", project: "Eco Vista", plotNumber: "E-014", amount: 1_250_000, status: "Confirmed" },
  { id: "BKG-0141", customer: "Priya Singh", project: "Signature Greens", plotNumber: "G-021", amount: 1_000_000, status: "Payment" },
  { id: "BKG-0139", customer: "Rakesh Yadav", project: "Eco Vista", plotNumber: "E-013", amount: 800_000, status: "Confirmed" },
];

const commission: CommissionSummary = { approvedTotal: 362_500 };

export const spaDashboard: DashboardConfig = {
  role: "spa",
  user,
  welcome: { subtitle: "", details: [
    { label: "", value: "Senior Property Advisor (SPA)" },
    { label: "Associate ID", value: user.associateId ?? "" },
    { label: "Upline", value: user.upline },
  ] },
  sidebar: {
    navigationLabel: "Primary navigation",
    logoutLabel: "Logout",
    items: [
      { id: "dashboard", label: "Dashboard", href: "/", icon: "home" },
      { id: "pas", label: "My PAs", href: "#pas", icon: "team" },
      { id: "customers", label: "Customers", href: "#customers", icon: "customers" },
      { id: "investors", label: "Investors", href: "#investors", icon: "investors" },
      { id: "bookings", label: "Bookings", href: "#bookings", icon: "bookings" },
      { id: "payments", label: "Payments", defaultExpanded: true, icon: "payments", requires: "financial", children: [
        { id: "collect-payment", label: "Collect Payment", href: "#collect-payment" },
        { id: "payment-receipts", label: "Payment Receipts", href: "#payment-receipts" },
        { id: "emi-management", label: "EMI Management", href: "#emi-management" },
      ] },
      { id: "commission", label: "My Commission", href: "#commission", icon: "commission", requires: "financial" },
      { id: "targets", label: "My Targets", href: "#targets", icon: "targets" },
      { id: "hierarchy", label: "Team & Hierarchy", href: "#team-hierarchy", icon: "hierarchy" },
      { id: "settings", label: "Profile & Settings", href: "#settings", icon: "settings" },
    ],
  },
  topbar: { title: "Dashboard", actions: [{ label: "Add Associate", icon: "userPlus", tone: "primary", secondLine: "Creates PA only", href: "/associates/new" }, { label: "Add Customer", icon: "customers", tone: "primary" }], notificationsLabel: "Notifications", userMenuLabel: "Open user menu" },
  stats,
  sections: [
    { type: "rankProgress", title: "Rank Promotion Progress", icon: "award", row: "promotion", progress: promotion },
    { type: "quickActions", title: "Quick Actions", icon: "lightning", row: "promotion", actions },
    { type: "recentBookings", title: "Recent Bookings", icon: "list", row: "bottom", bookings },
    { type: "commission", title: "My Commission", icon: "coins", row: "bottom", commission, requires: "financial" },
  ],
  permissions: { financial: true, restrictedAdminFinancials: false, adminFinancialVisibility: false, inOfficeCommission: false, inOfficeAssociateCreation: false },
};
