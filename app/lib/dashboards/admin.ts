import { createRoleScaffold } from "./scaffold";

// OD-04: enable only after the client signs off on restricted sales, commission, and payout data.
export const ENABLE_ADMIN_RESTRICTED_FINANCIALS = false;

export const adminDashboard = createRoleScaffold({
  role: "admin", name: "Admin", initials: "A", accountType: "System Admin", officeRole: "System Admin", associateRank: null,
  associateId: null, welcomeSubtitle: "Projects, Associates, Approvals, Payments", welcomeDetails: [{ label: "", value: "System Management" }],
  sidebarItems: [
    { id: "dashboard", label: "Dashboard", href: "/", icon: "home" },
    { id: "associates", label: "Associates", icon: "team", defaultExpanded: true, children: [
      { id: "associate-list", label: "Associate List", href: "#associate-list" }, { id: "approvals", label: "Approval Requests", href: "#approvals" },
    ] },
    { id: "projects", label: "Projects & Plots", icon: "project", defaultExpanded: true, children: [
      { id: "add-project", label: "Add Project", href: "#add-project" }, { id: "manage-projects", label: "Manage Projects", href: "#manage-projects" }, { id: "plot-inventory", label: "Plot Inventory", href: "#plot-inventory" },
    ] },
    { id: "customers", label: "Customers", href: "#customers", icon: "customers" },
    { id: "bookings", label: "Bookings", href: "#bookings", icon: "bookings" },
    { id: "payments", label: "Payments", href: "#payments", icon: "payments", requires: "financial" },
    { id: "commission-payouts", label: "Commission & Payouts", href: "#commission-payouts", icon: "commission", requires: "restrictedAdminFinancials" },
    { id: "reports", label: "Reports", href: "#reports", icon: "reports" },
    { id: "master-data", label: "Master Data", icon: "layers", children: [{ id: "master-projects", label: "Projects", href: "#master-projects" }] },
    { id: "settings", label: "Settings", href: "#settings", icon: "settings" },
  ],
  topbarActions: [{ label: "Add Associate", icon: "userPlus" }, { label: "Add Customer", icon: "customers" }],
  financial: true,
  restrictedAdminFinancials: ENABLE_ADMIN_RESTRICTED_FINANCIALS,
});
