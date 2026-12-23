import type { Booking, DashboardStat, QuickAction } from "../mock-data";
import { rankLadder } from "../mock-data";
import type { VisibilityCondition } from "../mock-data";
import { createRoleScaffold } from "./scaffold";

const allRolesVisible: VisibilityCondition = { ranks: [...rankLadder], statuses: ["Active"] };
const bookings: Booking[] = [
  { id: "BKG-1586", customer: "Suresh Rao", project: "Eco Vista", plotNumber: "E-014", amount: 1_000_000, status: "Confirmed" },
  { id: "BKG-1585", customer: "Anita Sharma", project: "Signature Greens", plotNumber: "G-021", amount: 850_000, status: "Pending" },
  { id: "BKG-1584", customer: "Rahul Mehta", project: "Eco Vista", plotNumber: "E-013", amount: 1_200_000, status: "Confirmed" },
  { id: "BKG-1583", customer: "Neha Verma", project: "Lake View", plotNumber: "L-009", amount: 500_000, status: "Pending" },
];
const actions: QuickAction[] = [
  { label: "Add Associate", secondLine: "All Ranks", icon: "userPlus", href: "/associates/new", tone: "blue", visibleWhen: allRolesVisible },
  { label: "Add Customer", icon: "customers", href: "#add-customer", tone: "green", visibleWhen: allRolesVisible },
  { label: "Add Booking", icon: "bookings", href: "#add-booking", tone: "purple", visibleWhen: allRolesVisible },
  { label: "Record Payment", icon: "payments", href: "#record-payment", tone: "amber", visibleWhen: allRolesVisible },
];
const stats: DashboardStat[] = [
  { label: "My Team", value: 326, icon: "team", tone: "team" },
  { label: "Total Customers", value: 1248, icon: "customers", tone: "customer" },
  { label: "Total Bookings", value: 512, icon: "bookings", tone: "booking" },
  { label: "Total Projects", value: 12, icon: "layers", tone: "investor" },
  { label: "Sales Value", value: 286_000_000, icon: "sales", tone: "sales", formatAsCurrency: true },
  { label: "My Commission", value: 4_850_000, icon: "commission", tone: "commission", formatAsCurrency: true, requires: "inOfficeCommission" },
];



export const inOfficeDashboard = createRoleScaffold({
  role: "in-office", name: "Office Associate", initials: "O", accountType: "Office Associate", officeRole: "Office Associate", associateRank: null,
  associateId: null, badge: "Office Associate", welcomeSubtitle: "", welcomeDetails: [{ label: "Office ID", value: "OFF001" }, { label: "Role", value: "In-Office Associate" }, { label: "Location", value: "Head Office, Bangalore" }],
  sidebarItems: [
    { id: "dashboard", label: "Dashboard", href: "/", icon: "home" },
    { id: "associates", label: "Associates", href: "#associates", icon: "team" },
    { id: "customers", label: "Customers", href: "#customers", icon: "customers" },
    { id: "investors", label: "Investors", href: "#investors", icon: "investors" },
    { id: "bookings", label: "Bookings", href: "#bookings", icon: "bookings" },
    { id: "payments", label: "Payments", href: "#payments", icon: "payments", requires: "financial" },
    { id: "commission", label: "Commission", href: "#commission", icon: "commission", requires: "inOfficeCommission" },
    { id: "hierarchy", label: "Team & Hierarchy", href: "#hierarchy", icon: "hierarchy" },
    { id: "reports", label: "Reports", href: "#reports", icon: "reports" },
    { id: "settings", label: "Profile & Settings", href: "#settings", icon: "settings" },
  ],
  topbarActions: [{ label: "Add Associate", icon: "userPlus", href: "/associates/new" }, { label: "Add Customer", icon: "customers" }],
  financial: true,
  inOfficeCommission: true,
  inOfficeAssociateCreation: true,
});

inOfficeDashboard.stats = stats;
inOfficeDashboard.sections = [
  { type: "quickActionPanel", title: "Quick Actions", icon: "lightning", row: "officeActions", columns: 2, actions },
  { type: "associateCreation", title: "Associate Creation (All Ranks)", icon: "team", row: "officeActions", description: "You can create associate profiles for all ranks.", ranks: rankLadder, requires: "inOfficeAssociateCreation" },
  { type: "teamHierarchy", title: "Team & Hierarchy", icon: "hierarchy", row: "officeActions", links: [{ label: "My Upline", href: "#my-upline" }, { label: "My Downline Team", href: "#my-downline" }, { label: "Complete Hierarchy", href: "#complete-hierarchy" }] },
  { type: "recentBookings", title: "Recent Bookings", icon: "bookings", row: "officeBottom", bookings, numbered: true },
  { type: "salesProgress", title: "My Sales Overview", icon: "reports", row: "officeBottom", target: 100_000_000, achieved: 62_000_000 },
];
