export const PAYMENT_SCREENS = [
  { id: "overview", label: "Payment Overview", href: "/admin/payments", icon: "payments", description: "Overall summary of demo payment activity, verification and approvals." },
  { id: "records", label: "All Payment Records", href: "/admin/payments/records", icon: "list", description: "Browse the illustrative payment register and inspect receipt details." },
  { id: "pending-verification", label: "Pending Verification", href: "/admin/payments/pending-verification", icon: "clock", description: "Demo payments awaiting an office verification review." },
  { id: "approval-queue", label: "Approval Queue", href: "/admin/payments/approval-queue", icon: "approval", description: "Illustrative verified payments waiting for a final approval review." },
  { id: "approved", label: "Approved Payments", href: "/admin/payments/approved", icon: "checkCircle", description: "Review demo payments shown as approved in this preview." },
  { id: "rejected-correction", label: "Rejected / Correction", href: "/admin/payments/rejected-correction", icon: "close", description: "Illustrative payments returned for correction or marked rejected." },
  { id: "ledger", label: "Payment Ledger", href: "/admin/payments/ledger", icon: "reports", description: "Explore a sample customer ledger and installment collection progress." },
  { id: "emi-management", label: "EMI Management", href: "/admin/payments/emi-management", icon: "bookings", description: "Review illustrative installment schedules, due amounts and collection status." },
  { id: "refunds-adjustments", label: "Refunds & Adjustments", href: "/admin/payments/refunds-adjustments", icon: "activity", description: "Review demo refund and adjustment requests with an approval workflow." },
] as const;

export type PaymentSection = (typeof PAYMENT_SCREENS)[number]["id"];

export function isPaymentSection(value: string): value is PaymentSection {
  return PAYMENT_SCREENS.some((screen) => screen.id === value);
}
