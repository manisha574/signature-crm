import type { Booking, DashboardStat, QuickAction, RankPromotionProgress, UserProfile } from "../mock-data";
import type { DashboardConfig, TeamOverviewRow } from "./types";

const user: UserProfile = {
  initials: "T",
  name: "TM 01",
  accountType: "Team Manager",
  officeRole: null,
  associateRank: "TM",
  accountStatus: "Active",
  associateId: "SD000128",
  upline: "AGM 01",
};

const stats: DashboardStat[] = [
  { label: "My SPAs", value: "3", icon: "team", tone: "associate" },
  { label: "My PAs", value: "18", icon: "customers", tone: "customer" },
  { label: "My Customers", value: "142", icon: "layers", tone: "investor" },
  { label: "My Bookings", value: "67", icon: "bookings", tone: "booking" },
  { label: "My Sales Value", value: 42_000_000, icon: "sales", tone: "sales", formatAsCurrency: true, requires: "financial" },
];

const promotion: RankPromotionProgress = {
  fromRank: "TM",
  targetPeriodMonths: 6,
  criteria: [
    { title: "Team Requirement", label: "Active SPAs", description: "3 Active SPAs", achieved: 3, target: 3, icon: "team" },
    { title: "Sales Requirement", label: "Team Multiplication", description: "(3 × Team Multiplication)", achieved: 210, target: 150, icon: "targets" },
  ],
  showSummary: false,
};

const actions: QuickAction[] = [
  { label: "Add Associate", secondLine: "Create SPA / PA", icon: "userPlus", href: "/associates/new", tone: "blue", visibleWhen: { ranks: ["TM"], statuses: ["Active"] } },
  { label: "Add Customer", icon: "customers", href: "#add-customer", tone: "green", visibleWhen: { ranks: ["TM"], statuses: ["Active"] } },
  { label: "Add Booking", icon: "bookings", href: "#add-booking", tone: "purple", visibleWhen: { ranks: ["TM"], statuses: ["Active"] } },
  { label: "Collect Payment", icon: "sales", href: "#collect-payment", tone: "amber", visibleWhen: { ranks: ["TM"], statuses: ["Active"] }, requires: "financial" },
];

const teamOverview: TeamOverviewRow[] = [
  { role: "SPA", total: 3, active: 3, totalSales: 28_000_000, bookings: 42 },
  { role: "PA", total: 18, active: 17, totalSales: 14_000_000, bookings: 25 },
  { role: "Total", total: 21, active: 20, totalSales: 42_000_000, bookings: 67 },
];

const bookings: Booking[] = [
  { id: "BKG-0142", customer: "Amit Kumar", project: "Eco Vista", plotNumber: "E-014", amount: 1_250_000, status: "Confirmed" },
  { id: "BKG-0141", customer: "Priya Singh", project: "Signature Greens", plotNumber: "G-021", amount: 1_000_000, status: "Payment" },
  { id: "BKG-0139", customer: "Rakesh Yadav", project: "Eco Vista", plotNumber: "E-013", amount: 800_000, status: "Confirmed" },
];

export const tmDashboard: DashboardConfig = {
  role: "tm",
  user,
  welcome: { subtitle: "", details: [
    { label: "", value: "Team Manager (TM)" },
    { label: "Associate ID", value: user.associateId ?? "" },
    { label: "Upline", value: user.upline },
  ] },
  sidebar: {
    navigationLabel: "Primary navigation",
    logoutLabel: "Logout",
    items: [
      { id: "dashboard", label: "Dashboard", href: "/", icon: "home" },
      { id: "my-team", label: "My Team", icon: "team", defaultExpanded: true, children: [
        { id: "team-spas", label: "SPAs", href: "#spas" },
        { id: "team-pas", label: "PAs", href: "#pas" },
      ] },
      { id: "customers", label: "Customers", href: "#customers", icon: "customers" },
      { id: "investors", label: "Investors", href: "#investors", icon: "investors" },
      { id: "bookings", label: "Bookings", href: "#bookings", icon: "bookings" },
      { id: "payments", label: "Payments", icon: "payments", requires: "financial", children: [
        { id: "collect-payment", label: "Collect Payment", href: "#collect-payment" },
        { id: "payment-receipts", label: "Payment Receipts", href: "#payment-receipts" },
        { id: "emi-management", label: "EMI Management", href: "#emi-management" },
      ] },
      { id: "commission", label: "My Commission", href: "#commission", icon: "commission", requires: "financial" },
      { id: "targets", label: "My Targets", href: "#targets", icon: "targets" },
      { id: "reports", label: "Reports", href: "#reports", icon: "reports" },
      { id: "settings", label: "Profile & Settings", href: "#settings", icon: "settings" },
    ],
  },
  topbar: { title: "Dashboard", actions: [{ label: "Add Associate", icon: "userPlus", tone: "primary", secondLine: "Creates SPA / PA", href: "/associates/new" }, { label: "Add Customer", icon: "customers", tone: "primary" }], notificationsLabel: "Notifications", userMenuLabel: "Open user menu" },
  stats,
  sections: [
    { type: "rankProgress", title: "Rank Promotion Progress", icon: "award", row: "promotion", progress: promotion },
    { type: "quickActions", title: "Quick Actions", icon: "lightning", row: "promotion", actions },
    { type: "teamOverview", title: "Team Overview", icon: "team", row: "details", rows: teamOverview },
    { type: "recentBookings", title: "Recent Bookings", icon: "list", row: "details", bookings },
  ],
  permissions: { financial: true, restrictedAdminFinancials: false, adminFinancialVisibility: false, inOfficeCommission: false, inOfficeAssociateCreation: false },
};
