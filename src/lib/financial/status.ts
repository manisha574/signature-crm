export const FINANCIAL_STATUS_TRANSITIONS = {
  RECORDED: ["SUBMITTED", "CANCELLED"], SUBMITTED: ["VERIFIED", "REJECTED"],
  VERIFIED: ["APPROVED", "REJECTED", "REVERSED"], APPROVED: ["PAYABLE", "REVERSED"],
  PAYABLE: ["PAID", "REVERSED"], PAID: ["REVERSED"], REJECTED: [], REVERSED: [], CANCELLED: [],
} as const;
export function canTransitionFinancialStatus(from: keyof typeof FINANCIAL_STATUS_TRANSITIONS, to: string) {
  return (FINANCIAL_STATUS_TRANSITIONS[from] as readonly string[]).includes(to);
}
