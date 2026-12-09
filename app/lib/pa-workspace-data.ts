import type { DashboardStat, IconName, StatusLabel } from "./mock-data";

export type PaRow = Record<string, string | number> & { id: string; status?: StatusLabel };
export type PaColumn = { key: string; label: string; money?: boolean };
export type PaWorkspaceDefinition = {
  title: string;
  subtitle: string;
  icon: IconName;
  addLabel?: string;
  stats: DashboardStat[];
  searchPlaceholder: string;
  columns?: PaColumn[];
  rows?: PaRow[];
  projectFilter?: boolean;
  statusFilter?: boolean;
  note?: string;
  layout?: "table" | "targets" | "team" | "profile";
};

const stat = (label: string, value: number, icon: IconName, tone: DashboardStat["tone"], formatAsCurrency = false): DashboardStat => ({ label, value, icon, tone, formatAsCurrency });

export const paWorkspace: Record<string, PaWorkspaceDefinition> = {
  customers: {
    title: "Customers", subtitle: "Manage your referred customers, track interest and conversions.", icon: "customers", addLabel: "Add Customer", searchPlaceholder: "Search by name, mobile or customer ID", projectFilter: true, statusFilter: true,
    stats: [stat("Total Customers", 12, "customers", "customer"), stat("New", 3, "userPlus", "booking"), stat("In Progress", 4, "bookings", "investor"), stat("Converted", 3, "check", "team"), stat("Follow Up", 2, "clock", "amber")],
    columns: [{ key: "customerId", label: "Customer ID" }, { key: "name", label: "Customer Name" }, { key: "mobile", label: "Mobile No." }, { key: "project", label: "Project" }, { key: "interest", label: "Interest" }, { key: "followUp", label: "Last Follow Up" }, { key: "status", label: "Status" }, { key: "action", label: "Action" }],
    rows: [
      { id: "CUS-0001", customerId: "CUS-0001", name: "Amit Kumar", mobile: "98765 43210", project: "Eco Vista", interest: "Booking", followUp: "20 Nov 2026", status: "Confirmed", action: "View · Edit · Follow up" },
      { id: "CUS-0002", customerId: "CUS-0002", name: "Priya Singh", mobile: "97654 32109", project: "Signature Greens", interest: "Site Visit", followUp: "19 Nov 2026", status: "Pending", action: "View · Edit · Follow up" },
      { id: "CUS-0003", customerId: "CUS-0003", name: "Rakesh Sharma", mobile: "96543 21098", project: "Eco Vista", interest: "Enquiry", followUp: "18 Nov 2026", status: "Upcoming", action: "View · Edit · Follow up" },
      { id: "CUS-0004", customerId: "CUS-0004", name: "Neha Verma", mobile: "98765 12345", project: "Signature Homes", interest: "Booking", followUp: "18 Nov 2026", status: "Confirmed", action: "View · Edit · Follow up" },
      { id: "CUS-0005", customerId: "CUS-0005", name: "Sandeep Rao", mobile: "93456 78901", project: "Eco Vista", interest: "Follow Up", followUp: "17 Nov 2026", status: "Pending", action: "View · Edit · Follow up" },
    ], note: "Sample records for layout preview. Customer list data is available through the existing API and can be connected separately.",
  },
  investors: {
    title: "Investors", subtitle: "Manage your investor leads, investment interest and booking conversions.", icon: "investors", addLabel: "Add Investor", searchPlaceholder: "Search by name, mobile or investor ID", projectFilter: true, statusFilter: true,
    stats: [stat("Total Investors", 3, "investors", "investor"), stat("Active", 2, "userPlus", "booking"), stat("In Discussion", 1, "clock", "amber"), stat("Converted", 0, "check", "team")],
    columns: [{ key: "investorId", label: "Investor ID" }, { key: "name", label: "Investor Name" }, { key: "mobile", label: "Mobile No." }, { key: "interest", label: "Investment Interest" }, { key: "project", label: "Project" }, { key: "status", label: "Status" }, { key: "action", label: "Action" }],
    rows: [
      { id: "INV-0001", investorId: "INV-0001", name: "Vikram Mehta", mobile: "98765 67890", interest: "Land Investment", project: "Eco Vista", status: "Active", action: "View · Edit · Booking" },
      { id: "INV-0002", investorId: "INV-0002", name: "Anjali Desai", mobile: "98234 56789", interest: "Plot Portfolio", project: "Signature Greens", status: "Pending", action: "View · Edit · Booking" },
      { id: "INV-0003", investorId: "INV-0003", name: "Rohit Gupta", mobile: "93456 12340", interest: "Bulk Booking", project: "Eco Vista", status: "Active", action: "View · Edit · Booking" },
    ], note: "Sample records for layout preview. Investor list data is available through the existing API and can be connected separately.",
  },
  receipts: {
    title: "Payment Receipts", subtitle: "View payment receipts and transaction details for your referred customers.", icon: "payments", searchPlaceholder: "Search by receipt no., booking ID or customer", projectFilter: true, statusFilter: true,
    stats: [stat("Total Payments", 4, "check", "team"), stat("Total Amount Received", 800000, "sales", "booking", true), stat("This Month", 300000, "bookings", "investor", true), stat("Verified Payments", 4, "layers", "investor")],
    columns: [{ key: "receipt", label: "Receipt No." }, { key: "booking", label: "Booking ID" }, { key: "customer", label: "Customer Name" }, { key: "project", label: "Project" }, { key: "plot", label: "Plot No." }, { key: "type", label: "Payment Type" }, { key: "amount", label: "Amount (₹)", money: true }, { key: "date", label: "Payment Date" }, { key: "status", label: "Status" }, { key: "action", label: "Action" }],
    rows: [
      { id: "RCPT-00124", receipt: "RCPT-00124", booking: "BKG-0106", customer: "Priya Singh", project: "Signature Greens", plot: "G-021", type: "Booking Amount", amount: 100000, date: "24 Nov 2026", status: "Received", action: "View · Download" },
      { id: "RCPT-00123", receipt: "RCPT-00123", booking: "BKG-0105", customer: "Rakesh Sharma", project: "Eco Vista", plot: "E-011", type: "EMI", amount: 50000, date: "20 Nov 2026", status: "Received", action: "View · Download" },
      { id: "RCPT-00122", receipt: "RCPT-00122", booking: "BKG-0104", customer: "Neha Verma", project: "Signature Homes", plot: "S-008", type: "Booking Amount", amount: 150000, date: "18 Nov 2026", status: "Received", action: "View · Download" },
      { id: "RCPT-00121", receipt: "RCPT-00121", booking: "BKG-0103", customer: "Sandeep Rao", project: "Eco Vista", plot: "E-005", type: "Booking Amount", amount: 500000, date: "10 Nov 2026", status: "Received", action: "View · Download" },
    ], note: "Payments are made by customers through the authorised company process. Receipts are generated after verification by the Admin/Accounts team.",
  },
  emi: {
    title: "EMI Management", subtitle: "Track EMI schedule, payment status and outstanding for your referred customers.", icon: "bookings", searchPlaceholder: "Search by customer, booking ID or plot no.", projectFilter: true, statusFilter: true,
    stats: [stat("Total Bookings (EMI)", 3, "payments", "booking"), stat("EMIs Paid", 8, "check", "team"), stat("EMIs Pending", 4, "hourglass", "amber"), stat("Overdue EMIs", 1, "close", "commission"), stat("Outstanding Amount", 750000, "sales", "investor", true)],
    columns: [{ key: "booking", label: "Booking ID" }, { key: "customer", label: "Customer Name" }, { key: "project", label: "Project" }, { key: "plot", label: "Plot No." }, { key: "plan", label: "EMI Plan" }, { key: "total", label: "Total Amount", money: true }, { key: "paid", label: "Paid Amount", money: true }, { key: "outstanding", label: "Outstanding", money: true }, { key: "due", label: "Next EMI Due" }, { key: "status", label: "EMI Status" }, { key: "action", label: "Action" }],
    rows: [
      { id: "BKG-0106", booking: "BKG-0106", customer: "Priya Singh", project: "Signature Greens", plot: "G-021", plan: "12 Months", total: 1000000, paid: 600000, outstanding: 400000, due: "05 Dec 2026", status: "Active", action: "View · Schedule" },
      { id: "BKG-0104", booking: "BKG-0104", customer: "Neha Verma", project: "Signature Homes", plot: "S-008", plan: "18 Months", total: 1500000, paid: 500000, outstanding: 1000000, due: "01 Dec 2026", status: "Pending", action: "View · Schedule" },
      { id: "BKG-0103", booking: "BKG-0103", customer: "Sandeep Rao", project: "Eco Vista", plot: "E-005", plan: "12 Months", total: 2700000, paid: 900000, outstanding: 1800000, due: "10 Dec 2026", status: "Upcoming", action: "View · Schedule" },
    ], note: "Sample EMI details. Schedule figures are for UI preview and are not payment instructions.",
  },
  commission: {
    title: "My Commission", subtitle: "Track your commission earnings, target progress and payout history as per the company commission structure.", icon: "commission", searchPlaceholder: "Search by booking ID, customer or plot", projectFilter: true, statusFilter: true,
    stats: [stat("Total Bookings", 7, "payments", "booking"), stat("Eligible Sales", 5, "check", "team"), stat("Commission Rate", 4, "commission", "investor"), stat("Commission Earned", 100000, "sales", "amber", true), stat("Commission Paid", 40000, "sales", "team", true)],
    columns: [{ key: "booking", label: "Booking ID" }, { key: "customer", label: "Customer Name" }, { key: "project", label: "Project" }, { key: "plot", label: "Plot No." }, { key: "value", label: "Plot Value (₹)", money: true }, { key: "commission", label: "Commission (4%)", money: true }, { key: "status", label: "Status" }, { key: "action", label: "Action" }],
    rows: [
      { id: "BKG-0107", booking: "BKG-0107", customer: "Amit Kumar", project: "Eco Vista", plot: "E-014", value: 1250000, commission: 50000, status: "Received", action: "View" },
      { id: "BKG-0106", booking: "BKG-0106", customer: "Priya Singh", project: "Signature Greens", plot: "G-021", value: 1000000, commission: 40000, status: "Received", action: "View" },
      { id: "BKG-0105", booking: "BKG-0105", customer: "Rakesh Sharma", project: "Eco Vista", plot: "E-011", value: 800000, commission: 32000, status: "Pending Approval", action: "View" },
      { id: "BKG-0104", booking: "BKG-0104", customer: "Neha Verma", project: "Signature Homes", plot: "S-008", value: 1500000, commission: 60000, status: "Pending Approval", action: "View" },
      { id: "BKG-0103", booking: "BKG-0103", customer: "Sandeep Rao", project: "Eco Vista", plot: "E-005", value: 2700000, commission: 108000, status: "Received", action: "View" },
    ], note: "Sample commission figures for preview. Final eligibility and payout follow the company commission policy.",
  },
  targets: {
    title: "My Targets", subtitle: "Track your sales target, promotion progress and incentive eligibility as per the company commission structure.", icon: "targets", searchPlaceholder: "Search eligible sales", projectFilter: true, layout: "targets",
    stats: [stat("Eligible Sales", 5, "check", "team"), stat("Target Sales", 10, "targets", "commission"), { label: "Target Achievement", value: "50%", icon: "reports", tone: "team" }, { label: "Review Period", value: "6 Months", icon: "bookings", tone: "investor" }, { label: "Sales Incentive", value: "₹ 3,000 / Plot", icon: "award", tone: "amber" }],
    columns: [{ key: "booking", label: "Booking ID" }, { key: "customer", label: "Customer Name" }, { key: "project", label: "Project" }, { key: "plot", label: "Plot No." }, { key: "date", label: "Booking Date" }, { key: "status", label: "Status" }, { key: "counts", label: "Counts in Target" }],
    rows: [
      { id: "BKG-0107", booking: "BKG-0107", customer: "Amit Kumar", project: "Eco Vista", plot: "E-014", date: "10 Oct 2026", status: "Confirmed", counts: "✓" },
      { id: "BKG-0106", booking: "BKG-0106", customer: "Priya Singh", project: "Signature Greens", plot: "G-021", date: "12 Oct 2026", status: "Confirmed", counts: "✓" },
      { id: "BKG-0105", booking: "BKG-0105", customer: "Rakesh Sharma", project: "Eco Vista", plot: "E-011", date: "25 Oct 2026", status: "Confirmed", counts: "✓" },
      { id: "BKG-0104", booking: "BKG-0104", customer: "Neha Verma", project: "Signature Homes", plot: "S-008", date: "05 Nov 2026", status: "Confirmed", counts: "✓" },
      { id: "BKG-0103", booking: "BKG-0103", customer: "Sandeep Rao", project: "Eco Vista", plot: "E-005", date: "10 Nov 2026", status: "Confirmed", counts: "✓" },
    ], note: "Promotion criteria: complete at least 10 eligible sales within 6 months and maintain regular business activity.",
  },
  team: {
    title: "Team Tree", subtitle: "View your upline (who referred you) and your downline (customers and investors added by you).", icon: "hierarchy", searchPlaceholder: "Search by name or mobile", layout: "team",
    stats: [stat("My Upline", 1, "team", "booking"), stat("My Customers", 3, "customers", "customer"), stat("My Investors", 1, "investors", "investor")],
    columns: [{ key: "name", label: "Name" }, { key: "mobile", label: "Mobile Number" }, { key: "project", label: "Project / Plot" }, { key: "added", label: "Added On" }, { key: "status", label: "Status" }, { key: "action", label: "Actions" }],
    rows: [
      { id: "CUS-0001", name: "Amit Singh", mobile: "+91 98765 11122", project: "Eco Vista – Plot A-102", added: "05 Oct 2026", status: "Active", action: "View" },
      { id: "CUS-0002", name: "Priya Sharma", mobile: "+91 98765 33445", project: "Eco Vista – Plot B-217", added: "12 Oct 2026", status: "Active", action: "View" },
      { id: "CUS-0003", name: "Rakesh Verma", mobile: "+91 98765 77889", project: "Eco Vista – Plot C-308", added: "18 Oct 2026", status: "Active", action: "View" },
    ], note: "Hierarchy rule: you can add Customers and Investors. Associate referrals and creation are handled through the authorised registration process.",
  },
  profile: {
    title: "Profile & Settings", subtitle: "Manage your profile, account security, notifications and other preferences.", icon: "settings", searchPlaceholder: "", layout: "profile", stats: [], note: "Profile information and preferences are sample content. Changes are not saved.",
  },
};
