import type { DashboardStat } from "../mock-data";
import type { CustomerDashboardData } from "./types";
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

const stats: DashboardStat[] = [
  { label: "My Bookings", value: 1, icon: "home", tone: "booking" },
  { label: "Total Amount", value: 1_250_000, icon: "layers", tone: "investor", formatAsCurrency: true },
  { label: "Amount Paid", value: 500_000, icon: "check", tone: "customer", formatAsCurrency: true },
  { label: "Balance", value: 750_000, icon: "payments", tone: "commission", formatAsCurrency: true },
];

const customerData: CustomerDashboardData = {
  booking: {
    id: "BKG-1042",
    project: "Eco Vista",
    plotNumber: "E-014",
    plotSize: "1200 Sq. Ft.",
    bookingDate: "10 Nov 2026",
    totalAmount: 1_250_000,
    status: "Active",
  },
  payment: { totalAmount: 1_250_000, paidAmount: 500_000, balanceAmount: 750_000 },
  actions: [
    { label: "Make Payment", icon: "payments", href: "#my-payments", tone: "green" },
    { label: "Download Receipt", icon: "reports", href: "#documents", tone: "blue" },
    { label: "Download Agreement", icon: "list", href: "#documents", tone: "purple" },
    { label: "Contact Support", icon: "customers", href: "#settings", tone: "amber" },
  ],
  schedule: [
    { number: 1, dueDate: "10 Dec 2026", amount: 50_000, status: "Pending" },
    { number: 2, dueDate: "10 Jan 2027", amount: 50_000, status: "Upcoming" },
    { number: 3, dueDate: "10 Feb 2027", amount: 50_000, status: "Upcoming" },
  ],
  project: { name: "Eco Vista", location: "Bangalore", type: "Residential Plots" },
};

customerDashboard.stats = stats;
customerDashboard.sections = [
  { type: "customerDashboard", title: "Customer booking and payment details", row: "customerDashboard", data: customerData },
];
