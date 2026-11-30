import { createRoleScaffold } from "./scaffold";

export const superAdminDashboard = createRoleScaffold({
  role: "super-admin", name: "Super Admin", initials: "U", accountType: "System Administrator", officeRole: "System Administrator", associateRank: null,
  associateId: null, welcomeSubtitle: "Manage Users, Projects, Plots, Approvals, Payments, Reports", welcomeDetails: [{ label: "", value: "Full System Access" }], financial: true,
  sidebarItems: [
    { id: "dashboard", label: "Dashboard", href: "/", icon: "home" },
    { id: "users", label: "User Management", icon: "team", defaultExpanded: true, children: [{ id: "associate-users", label: "Associates", href: "#associates" }, { id: "customer-users", label: "Customers", href: "#customers" }] },
    { id: "projects", label: "Projects & Plots", icon: "project", defaultExpanded: true, children: [{ id: "add-project", label: "Add Project", href: "#add-project" }, { id: "manage-projects", label: "Manage Projects", href: "#manage-projects" }, { id: "plot-inventory", label: "Plot Inventory", href: "#plot-inventory" }] },
    { id: "customers", label: "Customers", href: "#customers", icon: "customers" },
    { id: "bookings", label: "Bookings", href: "#bookings", icon: "bookings" },
    { id: "payments", label: "Payments", href: "#payments", icon: "payments", requires: "financial" },
    { id: "commission-payouts", label: "Commission & Payouts", href: "#commission-payouts", icon: "commission" },
    { id: "reports", label: "Reports & Analytics", href: "#reports", icon: "reports" },
    { id: "master-data", label: "Master Data", icon: "layers", children: [{ id: "master-projects", label: "Projects", href: "#master-projects" }] },
    { id: "settings", label: "Settings", href: "#settings", icon: "settings" },
  ],
  topbarActions: [{ label: "Add Associate", icon: "userPlus" }, { label: "Add Customer", icon: "customers" }],
});
