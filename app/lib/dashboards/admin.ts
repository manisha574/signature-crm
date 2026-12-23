import type { Booking, DashboardStat, QuickAction, VisibilityCondition } from "../mock-data";
import { rankLadder } from "../mock-data";
import type { ActivityItem, ProjectTile, StatTile } from "./types";
import { createRoleScaffold } from "./scaffold";
import { PAYMENT_SCREENS } from "../payments-navigation";

// Presentation default pending client decision OD-04; the backend must enforce real financial access.
export const adminFinancialVisibility = true;

const allRolesVisible: VisibilityCondition = { ranks: [...rankLadder], statuses: ["Active"] };
const stats: DashboardStat[] = [
  { label: "Total Associates", value: 1036, icon: "team", tone: "associate" },
  { label: "Total Customers", value: 3248, icon: "customers", tone: "customer" },
  { label: "Total Investors", value: 412, icon: "layers", tone: "investor" },
  { label: "Total Bookings", value: 986, icon: "bookings", tone: "booking" },
  // The Admin sales KPI is shown with mock data per the dashboard design request.
  { label: "Total Sales Value", value: 624_000_000, icon: "sales", tone: "sales", formatAsCurrency: true, requires: "adminFinancialVisibility" },
];
const actions: QuickAction[] = [
  { label: "Add Associate", icon: "userPlus", href: "/associates/new", tone: "blue", visibleWhen: allRolesVisible },
  { label: "Add Customer", icon: "customers", href: "/admin/customers", tone: "green", visibleWhen: allRolesVisible },
  { label: "Add Project", icon: "project", href: "/admin/projects/add", tone: "purple", visibleWhen: allRolesVisible },
  { label: "Manage Projects", icon: "list", href: "/admin/projects/manage", tone: "neutral", visibleWhen: allRolesVisible },
];
const neutralTiles: StatTile[] = [
  { label: "Bookings Awaiting Verification", value: 18, icon: "bookings", tone: "amber" },
  { label: "Receipt Tasks", value: 12, icon: "payments", tone: "blue" },
  { label: "New Enquiries", value: 46, icon: "customers", tone: "green" },
];
const projects: ProjectTile[] = [
  { label: "Total Projects", value: 12, icon: "project", tone: "blue" },
  { label: "Total Plots", value: 4860, icon: "layers", tone: "green" },
  { label: "Available Plots", value: 2946, icon: "bookings", tone: "amber" },
  { label: "Booked Plots", value: 1914, icon: "targets", tone: "red" },
];
const bookings: Booking[] = [
  { id: "BKG-0142", customer: "Amit Kumar", project: "Eco Vista", plotNumber: "E-014", amount: 1_250_000, status: "Confirmed" },
  { id: "BKG-0141", customer: "Priya Singh", project: "Signature Greens", plotNumber: "G-021", amount: 1_000_000, status: "Payment" },
  { id: "BKG-0139", customer: "Rakesh Yadav", project: "Eco Vista", plotNumber: "E-013", amount: 800_000, status: "Confirmed" },
];
const activities: ActivityItem[] = [
  { icon: "checkCircle", text: "Associate PA - BKG-0143 approved.", status: "Pending Approval", timestamp: "25 Nov 2026, 11:24 AM" },
  { icon: "building", text: "Project ‘Eco Vista Phase 2’ added.", status: "Confirmed", timestamp: "25 Nov 2026, 10:48 AM" },
  { icon: "sales", text: "Payment of", amount: 1_000_000, suffix: " received (BKG-0141).", status: "Received", timestamp: "25 Nov 2026, 10:15 AM" },
];

export const adminDashboard = createRoleScaffold({
  role: "admin", name: "Admin", initials: "A", accountType: "System Admin", officeRole: "System Admin", associateRank: null,
  associateId: null, welcomeSubtitle: "", welcomeDetails: [{ label: "", value: "System Management" }, { label: "", value: "Projects, Associates, Approvals, Payments" }],
  sidebarItems: [
    { id: "dashboard", label: "Dashboard", href: "/", icon: "home" },
    { id: "associates", label: "Associates", icon: "team", defaultExpanded: true, children: [
      { id: "associate-list", label: "Associate List", href: "/admin/associates" }, { id: "approvals", label: "Approval Requests", href: "/associates/approvals" }, { id: "add-associate", label: "Add Associate", href: "/associates/new" },
    ] },
    { id: "projects", label: "Projects & Plots", icon: "project", defaultExpanded: true, children: [
      { id: "add-project", label: "Add Project", href: "/admin/projects/add" }, { id: "manage-projects", label: "Manage Projects", href: "/admin/projects/manage" }, { id: "plot-inventory", label: "Plot Inventory", href: "/admin/projects/plots" },
    ] },
    { id: "customers", label: "Customers", href: "/admin/customers", icon: "customers" },
    { id: "investors", label: "Investors", href: "#investors", icon: "investors" },
    { id: "bookings", label: "Bookings", href: "/bookings", icon: "bookings" },
    { id: "payments", label: "Payments", icon: "payments", requires: "financial", autoExpandOnActive: true, highlightActiveChild: true, children: PAYMENT_SCREENS.map((screen) => ({ id: `payment-${screen.id}`, label: screen.label, href: screen.href, icon: screen.icon })) },
    { id: "commission-payouts", label: "Commission & Payouts", icon: "commission", requires: "adminFinancialVisibility", autoExpandOnActive: true, highlightActiveChild: true, children: [
      { id: "commission-overview", label: "Commission Overview", href: "/admin/commission" },
      { id: "commission-records", label: "Commission Records", href: "/admin/commission/records" },
      { id: "payout-requests", label: "Payout Requests", href: "/admin/commission/payout-requests" },
      { id: "approval-queue", label: "Approval Queue", href: "/admin/commission/approval-queue" },
      { id: "payouts-disbursed", label: "Payouts (Disbursed)", href: "/admin/commission/disbursed" },
      { id: "commission-rules", label: "Commission Rules", href: "/admin/commission/rules" },
      { id: "hierarchy-targets", label: "Hierarchy & Targets", href: "/admin/commission/hierarchy-targets" },
    ] },
    { id: "reports", label: "Reports", href: "#reports", icon: "reports" },
    { id: "master-data", label: "Master Data", icon: "layers", children: [{ id: "master-projects", label: "Projects", href: "#master-projects" }] },
    { id: "settings", label: "Settings", href: "#settings", icon: "settings" },
  ],
  topbarActions: [{ label: "Add Associate", icon: "userPlus", href: "/associates/new" }, { label: "Add Customer", icon: "customers", href: "/admin/customers" }],
  financial: true,
  adminFinancialVisibility,
  showChildBullets: true,
  rowOrder: { projectSales: ["projectOverview", "salesChart"] },
});

adminDashboard.stats = stats;
adminDashboard.sections = [
  ...(!adminFinancialVisibility ? [{ type: "officeOverview" as const, title: "Office Operations", icon: "bookings" as const, row: "officeOverview", tiles: neutralTiles }] : []),
  { type: "approvals", title: "Registration Approvals", icon: "approval", row: "approvals", href: "/associates/approvals", counts: { pending: 18, approved: 5894, rejected: 127 } },
  { type: "quickActionPanel", title: "Quick Actions", icon: "lightning", row: "approvals", columns: 4, actions },
  { type: "projectOverview", title: "Project Overview", icon: "project", row: "projectSales", href: "#projects", tiles: projects },
  { type: "salesChart", title: "Sales Overview", icon: "reports", row: "projectSales", points: [{ label: "Week 1", value: 18_000_000 }, { label: "Week 2", value: 54_000_000 }, { label: "Week 3", value: 62_000_000 }, { label: "Week 4", value: 90_000_000 }], thisMonth: 62_000_000, lastMonth: 45_000_000, periodLabel: "This Month", summary: "Weekly sales increase through week four. This month total sales are ₹ 6,20,00,000 compared with ₹ 4,50,00,000 last month.", requires: "adminFinancialVisibility" },
  { type: "recentBookings", title: "Recent Bookings", icon: "list", row: "activities", bookings, requires: "financial" },
  { type: "activities", title: "Recent Activities", icon: "activity", row: "activities", href: "#activities", items: activities, showStatusPills: false },
];
