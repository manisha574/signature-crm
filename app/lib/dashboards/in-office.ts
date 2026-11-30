import { createRoleScaffold } from "./scaffold";

export const inOfficeDashboard = createRoleScaffold({
  role: "in-office", name: "Office Associate", initials: "O", accountType: "Office Associate", officeRole: "Office Associate", associateRank: null,
  associateId: "SD000001", welcomeSubtitle: "Office Associate", welcomeDetails: [{ label: "Associate ID", value: "SD000001" }, { label: "Location", value: "Head Office, Bangalore" }],
  sidebarItems: [
    { id: "dashboard", label: "Dashboard", href: "/", icon: "home" },
    { id: "associates", label: "Associates", href: "#associates", icon: "team" },
    { id: "customers", label: "Customers", href: "#customers", icon: "customers" },
    { id: "investors", label: "Investors", href: "#investors", icon: "investors" },
    { id: "bookings", label: "Bookings", href: "#bookings", icon: "bookings" },
    { id: "payments", label: "Payments", href: "#payments", icon: "payments", requires: "financial" },
    { id: "commission", label: "Commission", href: "#commission", icon: "commission", requires: "financial" },
    { id: "hierarchy", label: "Team & Hierarchy", href: "#hierarchy", icon: "hierarchy" },
    { id: "reports", label: "Reports", href: "#reports", icon: "reports" },
    { id: "settings", label: "Profile & Settings", href: "#settings", icon: "settings" },
  ],
  topbarActions: [{ label: "Add Associate", icon: "userPlus" }, { label: "Add Customer", icon: "customers" }],
  financial: true,
});
