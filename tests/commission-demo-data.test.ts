import { describe, expect, it } from "vitest";
import { commissionTotals, demoAssociates, demoCommissionRecords, demoConfigurationVersions, demoPayoutRequests, demoTargets, descendantsCount, payoutTotals, sponsorOf } from "@/app/lib/commission-demo-data";

describe("Commission & Payouts shared demo data", () => {
  it("reconciles commission and payout request totals across the shared record set", () => {
    expect(commissionTotals().commission).toBe(payoutTotals().requested);
    expect(demoPayoutRequests).toHaveLength(demoCommissionRecords.length);
    for (const payout of demoPayoutRequests) {
      const record = demoCommissionRecords.find((item) => item.id === payout.recordId);
      expect(record).toBeDefined();
      expect(payout.amount).toBe(record?.commission);
      expect(payout.associateId).toBe(record?.associateId);
    }
  });

  it("has valid sponsor links and configurations for both commission rate tables", () => {
    for (const associate of demoAssociates) {
      if (associate.sponsorId) expect(sponsorOf(associate)?.id).toBe(associate.sponsorId);
      expect(descendantsCount(associate.id)).toBeGreaterThanOrEqual(0);
    }
    for (const version of demoConfigurationVersions) {
      expect(Object.keys(version.configuration.directRates as object).length).toBeGreaterThan(0);
      expect(Object.keys(version.configuration.leadershipRates as object).length).toBeGreaterThan(0);
    }
    expect(demoTargets.length).toBeGreaterThan(0);
  });
});
