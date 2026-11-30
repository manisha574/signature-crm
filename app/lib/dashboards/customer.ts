import { createRoleScaffold } from "./scaffold";

export const customerDashboard = createRoleScaffold({
  role: "customer", name: "Amit Kumar", initials: "C", accountType: "Customer", officeRole: null, associateRank: null,
  associateId: null, welcomeSubtitle: "", welcomeDetails: [{ label: "Customer ID", value: "CUST0142" }, { label: "Mobile", value: "+91 98765 43210" }],
  sidebarItems: [
    { id: "dashboard", label: "Dashboard", href: "/", icon: "home" },
    { id: "my-bookings", label: "My Bookings", href: "#my-bookings", icon: "bookings" },
    { id: "my-payments", label: "My Payments", href: "#my-payments", icon: "layers", requires: "financial" },
    { id: "my-emi", label: "My EMI", href: "#my-emi", icon: "payments" },
    { id: "documents", label: "Documents", href: "#documents", icon: "reports" },
    { id: "settings", label: "Profile & Settings", href: "#settings", icon: "settings" },
  ],
  financial: true,
});
