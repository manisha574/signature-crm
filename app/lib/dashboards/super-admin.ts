import type { DashboardStat, QuickAction, VisibilityCondition } from "../mock-data";
import { rankLadder } from "../mock-data";
import type { ActivityItem, ProjectTile, TableEntry } from "./types";
import { createRoleScaffold } from "./scaffold";
import { PAYMENT_SCREENS } from "../payments-navigation";

const allRolesVisible: VisibilityCondition = { ranks: [...rankLadder], statuses: ["Active"] };
const stats: DashboardStat[] = [
  { label: "Total Associates", value: 1248, icon: "team", tone: "associate" },
  { label: "Total Customers", value: 3562, icon: "customers", tone: "customer" },
  { label: "Total Investors", value: 428, icon: "layers", tone: "investor" },
  { label: "Total Bookings", value: 1084, icon: "bookings", tone: "booking" },
  { label: "Total Sales Value", value: 864_000_000, icon: "sales", tone: "sales", formatAsCurrency: true },
];
const actions: QuickAction[] = [
  { label: "Add Associate", icon: "userPlus", href: "/associates/new", tone: "blue", visibleWhen: allRolesVisible },
  { label: "Add Customer", icon: "customers", href: "/admin/customers", tone: "green", visibleWhen: allRolesVisible },
  { label: "Add Project", icon: "project", href: "/admin/projects/add", tone: "purple", visibleWhen: allRolesVisible },
  { label: "Manage Projects", icon: "list", href: "/admin/projects/manage", tone: "neutral", visibleWhen: allRolesVisible },
  { label: "System Settings", icon: "settings", href: "#settings", tone: "blue", visibleWhen: allRolesVisible },
];
const projects: ProjectTile[] = [
  { label: "Total Projects", value: 12, icon: "project", tone: "blue" },
  { label: "Total Plots", value: 4860, icon: "layers", tone: "green" },
  { label: "Available Plots", value: 2946, icon: "bookings", tone: "amber" },
  { label: "Booked Plots", value: 1914, icon: "targets", tone: "red" },
];
const activities: ActivityItem[] = [
  { icon: "userPlus", text: "Associate registration: PA - BKG-0143", status: "Pending Approval", timestamp: "25 Nov 2026, 11:24 AM" },
  { icon: "bookings", text: "Booking confirmed: BKG-0142", status: "Confirmed", timestamp: "25 Nov 2026, 10:48 AM" },
  { icon: "sales", text: "Payment received:", amount: 1_000_000, suffix: " (BKG-0141)", status: "Received", timestamp: "25 Nov 2026, 10:15 AM" },
];
const leftHierarchy: TableEntry[] = [
  { id: "pa", label: "PA", value: 902 }, { id: "spa", label: "SPA", value: 210 }, { id: "tm", label: "TM", value: 68 }, { id: "agm", label: "AGM", value: 32 },
];
const rightHierarchy: TableEntry[] = [
  { id: "bm", label: "BM", value: 18 }, { id: "rbm", label: "RBM", value: 10 }, { id: "zbm", label: "ZBM", value: 5 }, { id: "ebp", label: "EBP / EP", value: 2 }, { id: "cbp", label: "CBP / CP", value: 1 },
];

export const superAdminDashboard = createRoleScaffold({
  role: "super-admin", name: "Super Admin", initials: "U", accountType: "System Administrator", officeRole: "System Administrator", associateRank: null,
  associateId: null, welcomeSubtitle: "", welcomeDetails: [{ label: "", value: "Full System Access" }, { label: "", value: "Manage Users, Projects, Plots, Approvals, Payments, Reports" }],
  sidebarItems: [
    { id: "dashboard", label: "Dashboard", href: "/", icon: "home" },
    { id: "users", label: "User Management", icon: "team", defaultExpanded: true, children: [{ id: "associate-users", label: "Associates", href: "/admin/associates" }, { id: "approval-requests", label: "Approval Requests", href: "/associates/approvals" }, { id: "customer-users", label: "Customers", href: "/admin/customers" }, { id: "admin-users", label: "Admins", href: "/admins" }, { id: "add-admin", label: "Add Admin", href: "/admins/new" }, { id: "add-associate", label: "Add Associate", href: "/associates/new" }] },
    { id: "projects", label: "Projects & Plots", icon: "project", defaultExpanded: true, children: [{ id: "add-project", label: "Add Project", href: "/admin/projects/add" }, { id: "manage-projects", label: "Manage Projects", href: "/admin/projects/manage" }, { id: "plot-inventory", label: "Plot Inventory", href: "/admin/projects/plots" }] },
    { id: "customers", label: "Customers", href: "/admin/customers", icon: "customers" },
    { id: "investors", label: "Investors", href: "#investors", icon: "investors" },
    { id: "bookings", label: "Bookings", href: "/bookings", icon: "bookings" },
    { id: "payments", label: "Payments", icon: "payments", requires: "financial", autoExpandOnActive: true, highlightActiveChild: true, children: PAYMENT_SCREENS.map((screen) => ({ id: `payment-${screen.id}`, label: screen.label, href: screen.href, icon: screen.icon })) },
    { id: "commission-payouts", label: "Commission & Payouts", icon: "commission", requires: "financial", autoExpandOnActive: true, highlightActiveChild: true, children: [
      { id: "commission-overview", label: "Commission Overview", href: "/admin/commission" },
      { id: "commission-records", label: "Commission Records", href: "/admin/commission/records" },
      { id: "payout-requests", label: "Payout Requests", href: "/admin/commission/payout-requests" },
      { id: "approval-queue", label: "Approval Queue", href: "/admin/commission/approval-queue" },
      { id: "payouts-disbursed", label: "Payouts (Disbursed)", href: "/admin/commission/disbursed" },
      { id: "commission-rules", label: "Commission Rules", href: "/admin/commission/rules" },
      { id: "hierarchy-targets", label: "Hierarchy & Targets", href: "/admin/commission/hierarchy-targets" },
    ] },
    { id: "reports", label: "Reports & Analytics", href: "#reports", icon: "reports" },
    { id: "master-data", label: "Master Data", icon: "layers", children: [{ id: "master-projects", label: "Projects", href: "#master-projects" }] },
    { id: "settings", label: "Settings", href: "#settings", icon: "settings" },
  ],
  topbarActions: [{ label: "Add Associate", icon: "userPlus", href: "/associates/new" }, { label: "Add Customer", icon: "customers", href: "/admin/customers" }],
  financial: true,
  showChildBullets: true,
  rowOrder: { salesProjects: ["salesChart", "projectOverview"] },
  rowColumns: { approvals: "lg:grid-cols-[1.1fr_0.9fr]" },
});

superAdminDashboard.stats = stats;
superAdminDashboard.sections = [
  { type: "approvals", title: "Registration Approvals", icon: "approval", row: "approvals", href: "/associates/approvals", counts: { pending: 24, approved: 6482, rejected: 138 } },
  { type: "quickActionPanel", title: "Quick Actions", icon: "lightning", row: "approvals", columns: 5, actions },
  { type: "salesChart", title: "Sales Overview", icon: "reports", row: "salesProjects", points: [{ label: "Week 1", value: 24_000_000 }, { label: "Week 2", value: 57_000_000 }, { label: "Week 3", value: 64_000_000 }, { label: "Week 4", value: 86_000_000 }], thisMonth: 86_000_000, lastMonth: 62_000_000, periodLabel: "This Month", summary: "Weekly sales rise from ₹ 2,40,00,000 in week one to ₹ 8,60,00,000 in week four. This month is compared with last month." },
  { type: "projectOverview", title: "Project Overview", icon: "project", row: "salesProjects", href: "#projects", tiles: projects },
  { type: "activities", title: "Recent System Activity", icon: "bookings", row: "activitiesHierarchy", href: "#activities", items: activities },
  { type: "hierarchyCounts", title: "Associate Hierarchy", icon: "hierarchy", row: "activitiesHierarchy", href: "#hierarchy", left: leftHierarchy, right: rightHierarchy },
];
