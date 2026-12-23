import type { FinancialConfiguration } from "./api";

export type DemoAssociate = {
  id: string;
  name: string;
  sgId: string;
  rank: string;
  status: "ACTIVE" | "PENDING_APPROVAL" | "INACTIVE";
  sponsorId: string | null;
  mobile: string;
  email: string;
  city: string;
  directTeamCount: number;
  targetSales: number;
  achievedSales: number;
  targetPlots: number;
  achievedPlots: number;
};

export type DemoCommissionRecord = {
  id: string;
  bookingId: string;
  associateId: string;
  customerName: string;
  project: string;
  plot: string;
  saleValue: number;
  directRate: number;
  directCommission: number;
  leadershipCommission: number;
  commission: number;
  status: "PENDING" | "APPROVED" | "PAID" | "REJECTED";
  date: string;
  approvedBy: string | null;
};

export type DemoPayoutRequest = {
  id: string;
  recordId: string;
  associateId: string;
  amount: number;
  eligibleAmount: number;
  status: "PENDING_VERIFICATION" | "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "PAID";
  requestedOn: string;
  verifiedOn: string | null;
  verifiedBy: string | null;
  paidOn?: string | null;
  rejectionReason?: string;
};

export type DemoTarget = {
  id: string;
  associateId: string;
  periodStart: string;
  periodEnd: string;
  targetPlotCount: number;
  achievedPlotCount: number;
  targetSales: number;
  achievedSales: number;
  incentivePerPlot: number;
  status: "ON_TRACK" | "IN_PROGRESS" | "ACHIEVED";
};

export const demoAssociates: DemoAssociate[] = [
  { id: "acc-ravi", name: "Ravi Sharma", sgId: "AS-00001", rank: "RBM", status: "ACTIVE", sponsorId: null, mobile: "+91 98765 11101", email: "ravi.sharma@example.test", city: "Bengaluru", directTeamCount: 3, targetSales: 12_000_000, achievedSales: 8_400_000, targetPlots: 10, achievedPlots: 7 },
  { id: "acc-priya", name: "Priya Verma", sgId: "AS-00025", rank: "SPA", status: "ACTIVE", sponsorId: "acc-ravi", mobile: "+91 98765 11125", email: "priya.verma@example.test", city: "Bengaluru", directTeamCount: 2, targetSales: 8_000_000, achievedSales: 6_200_000, targetPlots: 8, achievedPlots: 6 },
  { id: "acc-neha", name: "Neha Gupta", sgId: "AS-00047", rank: "BM", status: "ACTIVE", sponsorId: "acc-ravi", mobile: "+91 98765 11147", email: "neha.gupta@example.test", city: "Mysuru", directTeamCount: 2, targetSales: 10_000_000, achievedSales: 8_100_000, targetPlots: 10, achievedPlots: 8 },
  { id: "acc-rakesh", name: "Rakesh Sharma", sgId: "AS-00034", rank: "TM", status: "ACTIVE", sponsorId: "acc-ravi", mobile: "+91 98765 11134", email: "rakesh.sharma@example.test", city: "Bengaluru", directTeamCount: 1, targetSales: 9_000_000, achievedSales: 7_500_000, targetPlots: 8, achievedPlots: 7 },
  { id: "acc-saurabh", name: "Saurabh Singh", sgId: "AS-00041", rank: "PA", status: "ACTIVE", sponsorId: "acc-priya", mobile: "+91 98765 11141", email: "saurabh.singh@example.test", city: "Bengaluru", directTeamCount: 0, targetSales: 4_000_000, achievedSales: 2_000_000, targetPlots: 5, achievedPlots: 3 },
  { id: "acc-amit", name: "Amit Das", sgId: "AS-00126", rank: "PA", status: "ACTIVE", sponsorId: "acc-priya", mobile: "+91 98765 11226", email: "amit.das@example.test", city: "Bengaluru", directTeamCount: 0, targetSales: 4_000_000, achievedSales: 800_000, targetPlots: 5, achievedPlots: 1 },
  { id: "acc-kavita", name: "Kavita Rao", sgId: "AS-00052", rank: "SPA", status: "ACTIVE", sponsorId: "acc-neha", mobile: "+91 98765 11152", email: "kavita.rao@example.test", city: "Mysuru", directTeamCount: 1, targetSales: 6_000_000, achievedSales: 1_550_000, targetPlots: 6, achievedPlots: 2 },
  { id: "acc-divya", name: "Divya Nair", sgId: "AS-00058", rank: "PA", status: "ACTIVE", sponsorId: "acc-kavita", mobile: "+91 98765 11158", email: "divya.nair@example.test", city: "Mysuru", directTeamCount: 0, targetSales: 3_000_000, achievedSales: 650_000, targetPlots: 4, achievedPlots: 1 },
  { id: "acc-sandeep", name: "Sandeep Rao", sgId: "AS-00031", rank: "PA", status: "ACTIVE", sponsorId: "acc-rakesh", mobile: "+91 98765 11131", email: "sandeep.rao@example.test", city: "Bengaluru", directTeamCount: 0, targetSales: 5_000_000, achievedSales: 1_800_000, targetPlots: 6, achievedPlots: 2 },
];

export const demoCommissionRecords: DemoCommissionRecord[] = [
  { id: "SL-000841", bookingId: "BKG-001017", associateId: "acc-saurabh", customerName: "Amit Kumar", project: "Eco Vista", plot: "E-014", saleValue: 1_250_000, directRate: 4, directCommission: 50_000, leadershipCommission: 25_000, commission: 75_000, status: "APPROVED", date: "2026-10-05", approvedBy: "Admin (AD-001)" },
  { id: "SL-000842", bookingId: "BKG-001016", associateId: "acc-amit", customerName: "Priya Sharma", project: "Signature Greens", plot: "G-021", saleValue: 800_000, directRate: 4, directCommission: 32_000, leadershipCommission: 16_000, commission: 48_000, status: "PENDING", date: "2026-10-08", approvedBy: null },
  { id: "SL-000843", bookingId: "BKG-001015", associateId: "acc-neha", customerName: "Rohit Mehta", project: "Lake View", plot: "D-002", saleValue: 1_500_000, directRate: 8.5, directCommission: 127_500, leadershipCommission: 30_000, commission: 157_500, status: "PAID", date: "2026-10-10", approvedBy: "Super Admin (SA-001)" },
  { id: "SL-000844", bookingId: "BKG-001014", associateId: "acc-priya", customerName: "Anjali Verma", project: "Green Hills", plot: "C-003", saleValue: 1_000_000, directRate: 6, directCommission: 60_000, leadershipCommission: 20_000, commission: 80_000, status: "PENDING", date: "2026-10-12", approvedBy: null },
  { id: "SL-000845", bookingId: "BKG-001013", associateId: "acc-kavita", customerName: "Suresh Das", project: "Eco Vista", plot: "A-010", saleValue: 900_000, directRate: 6, directCommission: 54_000, leadershipCommission: 18_000, commission: 72_000, status: "PENDING", date: "2026-10-14", approvedBy: null },
  { id: "SL-000846", bookingId: "BKG-001012", associateId: "acc-rakesh", customerName: "Meena Gupta", project: "Lake View", plot: "B-008", saleValue: 2_200_000, directRate: 7, directCommission: 154_000, leadershipCommission: 44_000, commission: 198_000, status: "APPROVED", date: "2026-10-17", approvedBy: "Super Admin (SA-001)" },
  { id: "SL-000847", bookingId: "BKG-001011", associateId: "acc-divya", customerName: "Karan Rao", project: "Green Hills", plot: "C-006", saleValue: 650_000, directRate: 4, directCommission: 26_000, leadershipCommission: 13_000, commission: 39_000, status: "REJECTED", date: "2026-10-19", approvedBy: "Admin (AD-001)" },
  { id: "SL-000848", bookingId: "BKG-001010", associateId: "acc-sandeep", customerName: "Pooja Tiwari", project: "Lake View", plot: "D-001", saleValue: 1_800_000, directRate: 4, directCommission: 72_000, leadershipCommission: 36_000, commission: 108_000, status: "PAID", date: "2026-10-21", approvedBy: "Super Admin (SA-001)" },
  { id: "SL-000849", bookingId: "BKG-001009", associateId: "acc-ravi", customerName: "Vikram Singh", project: "Eco Vista", plot: "E-009", saleValue: 2_100_000, directRate: 7, directCommission: 147_000, leadershipCommission: 42_000, commission: 189_000, status: "PAID", date: "2026-10-24", approvedBy: "Super Admin (SA-001)" },
  { id: "SL-000850", bookingId: "BKG-001008", associateId: "acc-saurabh", customerName: "Neeraj Mehta", project: "Signature Greens", plot: "A-005", saleValue: 750_000, directRate: 4, directCommission: 30_000, leadershipCommission: 15_000, commission: 45_000, status: "APPROVED", date: "2026-10-27", approvedBy: "Admin (AD-001)" },
];

export const demoPayoutRequests: DemoPayoutRequest[] = [
  { id: "PR-000528", recordId: "SL-000841", associateId: "acc-saurabh", amount: 75_000, eligibleAmount: 75_000, status: "PENDING_VERIFICATION", requestedOn: "2026-10-28", verifiedOn: null, verifiedBy: null },
  { id: "PR-000527", recordId: "SL-000842", associateId: "acc-amit", amount: 48_000, eligibleAmount: 48_000, status: "PENDING_APPROVAL", requestedOn: "2026-10-27", verifiedOn: "2026-10-29", verifiedBy: "Finance Admin (AD-004)" },
  { id: "PR-000526", recordId: "SL-000843", associateId: "acc-neha", amount: 157_500, eligibleAmount: 157_500, status: "PAID", requestedOn: "2026-10-25", verifiedOn: "2026-10-27", verifiedBy: "Finance Admin (AD-004)", paidOn: "2026-11-02" },
  { id: "PR-000525", recordId: "SL-000844", associateId: "acc-priya", amount: 80_000, eligibleAmount: 80_000, status: "PENDING_APPROVAL", requestedOn: "2026-10-24", verifiedOn: "2026-10-28", verifiedBy: "Finance Admin (AD-004)" },
  { id: "PR-000524", recordId: "SL-000845", associateId: "acc-kavita", amount: 72_000, eligibleAmount: 72_000, status: "PENDING_APPROVAL", requestedOn: "2026-10-22", verifiedOn: "2026-10-27", verifiedBy: "Finance Admin (AD-004)" },
  { id: "PR-000523", recordId: "SL-000846", associateId: "acc-rakesh", amount: 198_000, eligibleAmount: 198_000, status: "APPROVED", requestedOn: "2026-10-20", verifiedOn: "2026-10-24", verifiedBy: "Finance Admin (AD-004)" },
  { id: "PR-000522", recordId: "SL-000847", associateId: "acc-divya", amount: 39_000, eligibleAmount: 0, status: "REJECTED", requestedOn: "2026-10-19", verifiedOn: "2026-10-22", verifiedBy: "Finance Admin (AD-004)", rejectionReason: "Booking cancellation is under review." },
  { id: "PR-000521", recordId: "SL-000848", associateId: "acc-sandeep", amount: 108_000, eligibleAmount: 108_000, status: "PAID", requestedOn: "2026-10-18", verifiedOn: "2026-10-21", verifiedBy: "Finance Admin (AD-004)", paidOn: "2026-10-30" },
  { id: "PR-000520", recordId: "SL-000849", associateId: "acc-ravi", amount: 189_000, eligibleAmount: 189_000, status: "PAID", requestedOn: "2026-10-16", verifiedOn: "2026-10-20", verifiedBy: "Finance Admin (AD-004)", paidOn: "2026-10-28" },
  { id: "PR-000519", recordId: "SL-000850", associateId: "acc-saurabh", amount: 45_000, eligibleAmount: 45_000, status: "APPROVED", requestedOn: "2026-10-15", verifiedOn: "2026-10-18", verifiedBy: "Finance Admin (AD-004)" },
];

export const demoTargets: DemoTarget[] = [
  { id: "target-ravi", associateId: "acc-ravi", periodStart: "2026-10-01", periodEnd: "2027-03-31", targetPlotCount: 10, achievedPlotCount: 7, targetSales: 12_000_000, achievedSales: 8_400_000, incentivePerPlot: 3_000, status: "IN_PROGRESS" },
  { id: "target-priya", associateId: "acc-priya", periodStart: "2026-10-01", periodEnd: "2027-03-31", targetPlotCount: 8, achievedPlotCount: 6, targetSales: 8_000_000, achievedSales: 6_200_000, incentivePerPlot: 3_000, status: "ON_TRACK" },
  { id: "target-neha", associateId: "acc-neha", periodStart: "2026-10-01", periodEnd: "2027-03-31", targetPlotCount: 10, achievedPlotCount: 8, targetSales: 10_000_000, achievedSales: 8_100_000, incentivePerPlot: 3_000, status: "ON_TRACK" },
  { id: "target-saurabh", associateId: "acc-saurabh", periodStart: "2026-10-01", periodEnd: "2027-03-31", targetPlotCount: 5, achievedPlotCount: 3, targetSales: 4_000_000, achievedSales: 2_000_000, incentivePerPlot: 3_000, status: "IN_PROGRESS" },
  { id: "target-kavita", associateId: "acc-kavita", periodStart: "2026-10-01", periodEnd: "2027-03-31", targetPlotCount: 6, achievedPlotCount: 2, targetSales: 6_000_000, achievedSales: 1_550_000, incentivePerPlot: 3_000, status: "IN_PROGRESS" },
];

export const demoConfigurationVersions: FinancialConfiguration[] = [
  { id: "demo-config-v2", version: "commission-demo-v2", effective_from: "2026-10-01T00:00:00.000Z", effective_to: null, status: "ACTIVE", configuration: { currency: "INR", commissionBase: "VERIFIED_PAYMENT_RECEIVED", formulaVersion: "demo-formula-v2", reviewPeriod: "6 months", directRates: { PA: "4.00", SPA: "6.00", TM: "7.00", AGM: "8.00", BM: "8.50", RBM: "8.75", ZBM: "9.00", EBP: null, CBP: null }, leadershipRates: { SPA: "2.00", TM: "1.00", AGM: "1.00", BM: "0.50", RBM: "0.25", ZBM: "0.25", EBP: "0.25", CBP: "0.25" }, promotionRules: { "PA → SPA": "10 eligible sales within 6 months", "SPA → TM": "5 active PAs and 60% business target", "TM → AGM": "5 SPAs and 60% team target", "AGM → BM": "5 TMs and 60% area target", "BM → RBM": "3 AGMs and active regional structure", "RBM → ZBM": "3 BMs and 60% zonal target", "ZBM → EBP": "Management assessment and approval", "EBP → CBP": "Management / Board approval" }, salesIncentive: { incentivePerEligiblePlot: "3000", targetPeriodMonths: "6", status: "DEMO_POLICY" } }, created_by_user_id: "demo-user", activated_by_user_id: "demo-super-admin", created_at: "2026-10-01T00:00:00.000Z", activated_at: "2026-10-01T00:00:00.000Z" },
  { id: "demo-config-v1", version: "commission-demo-v1", effective_from: "2026-04-01T00:00:00.000Z", effective_to: "2026-09-30T23:59:59.000Z", status: "RETIRED", configuration: { currency: "INR", commissionBase: "VERIFIED_PAYMENT_RECEIVED", formulaVersion: "demo-formula-v1", directRates: { PA: "4.00", SPA: "6.00", TM: "7.00", BM: "8.00", RBM: "8.50" }, leadershipRates: { SPA: "1.50", TM: "1.00", BM: "0.50", RBM: "0.25" } }, created_by_user_id: "demo-user", activated_by_user_id: "demo-super-admin", created_at: "2026-04-01T00:00:00.000Z", activated_at: "2026-04-01T00:00:00.000Z" },
];

export function demoAssociate(associateId: string) {
  return demoAssociates.find((associate) => associate.id === associateId)!;
}

export function sponsorOf(associate: DemoAssociate) {
  return associate.sponsorId ? demoAssociates.find((item) => item.id === associate.sponsorId) ?? null : null;
}

export function commissionTotals(records = demoCommissionRecords) {
  return records.reduce((totals, record) => {
    totals.sales += record.saleValue;
    totals.commission += record.commission;
    totals.direct += record.directCommission;
    totals.leadership += record.leadershipCommission;
    if (record.status !== "REJECTED") totals.eligible += record.commission;
    if (record.status === "PENDING") totals.pending += record.commission;
    if (record.status === "APPROVED") totals.approved += record.commission;
    if (record.status === "PAID") totals.paid += record.commission;
    if (record.status === "REJECTED") totals.rejected += record.commission;
    return totals;
  }, { sales: 0, commission: 0, direct: 0, leadership: 0, eligible: 0, pending: 0, approved: 0, paid: 0, rejected: 0 });
}

export function payoutTotals(requests = demoPayoutRequests) {
  return requests.reduce((totals, request) => {
    totals.requests += 1;
    totals.requested += request.amount;
    totals.eligible += request.eligibleAmount;
    if (request.status === "PENDING_VERIFICATION") totals.pendingVerification += request.amount;
    if (request.status === "PENDING_APPROVAL") totals.pendingApproval += request.amount;
    if (request.status === "APPROVED") totals.approved += request.amount;
    if (request.status === "REJECTED") totals.rejected += request.amount;
    if (request.status === "PAID") totals.paid += request.amount;
    return totals;
  }, { requests: 0, requested: 0, eligible: 0, pendingVerification: 0, pendingApproval: 0, approved: 0, rejected: 0, paid: 0 });
}

export function associateSales(associateId: string) {
  return demoCommissionRecords.filter((record) => record.associateId === associateId).reduce((sum, record) => sum + record.saleValue, 0);
}

export function teamSales(associateId: string): number {
  const children = demoAssociates.filter((associate) => associate.sponsorId === associateId);
  return associateSales(associateId) + children.reduce((sum, child) => sum + teamSales(child.id), 0);
}

export function descendantsCount(associateId: string): number {
  const children = demoAssociates.filter((associate) => associate.sponsorId === associateId);
  return children.length + children.reduce((sum, child) => sum + descendantsCount(child.id), 0);
}
