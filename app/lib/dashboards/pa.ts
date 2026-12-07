import { commissionSummary, dashboardStats, quickActions, rankPromotionProgress, recentBookings, userProfile } from "../mock-data";
import type { DashboardConfig } from "./types";

export const paDashboard: DashboardConfig = {
  role: "pa",
  user: userProfile,
  welcome: { subtitle: "", details: [
    { label: "", value: "Property Associate (PA)" },
    { label: "Associate ID", value: userProfile.associateId ?? "" },
    { label: "Upline", value: userProfile.upline },
  ] },
  sidebar: {
    navigationLabel: "Primary navigation",
    logoutLabel: "Logout",
    items: [
      { id: "dashboard", label: "Dashboard", href: "/", icon: "home" },
      { id: "customers", label: "Customers", href: "/customers", icon: "customers" },
      { id: "investors", label: "Investors", href: "/investors", icon: "investors" },
      { id: "bookings", label: "Bookings", href: "/bookings", icon: "bookings" },
      { id: "payments", label: "Payments", icon: "payments", requires: "financial", children: [
        { id: "collect-payment", label: "Collect Payment", href: "#collect-payment", icon: "payments" },
        { id: "payment-receipts", label: "Payment Receipts", href: "/payments/receipts", icon: "payments" },
        { id: "emi-management", label: "EMI Management", href: "/payments/emi", icon: "payments" },
      ] },
      { id: "commission", label: "My Commission", href: "/commission", icon: "commission", requires: "financial" },
      { id: "targets", label: "My Targets", href: "/targets", icon: "targets" },
      { id: "team-tree", label: "Team Tree", href: "/team-tree", icon: "hierarchy" },
      { id: "settings", label: "Profile & Settings", href: "/profile", icon: "settings" },
    ],
  },
  topbar: { title: "Dashboard", actions: [], notificationsLabel: "Notifications", userMenuLabel: "Open user menu" },
  stats: dashboardStats,
  sections: [
    { type: "rankProgress", title: "Rank Promotion Progress", icon: "award", row: "promotion", progress: rankPromotionProgress },
    { type: "quickActions", title: "Quick Actions", icon: "lightning", row: "promotion", actions: quickActions },
    { type: "recentBookings", title: "Recent Bookings", icon: "list", row: "bottom", bookings: recentBookings },
    { type: "commission", title: "My Commission", icon: "coins", row: "bottom", commission: commissionSummary, requires: "financial" },
  ],
  permissions: { financial: true, restrictedAdminFinancials: false, adminFinancialVisibility: false, inOfficeCommission: false, inOfficeAssociateCreation: false },
};
