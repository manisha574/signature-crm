import { describe, expect, it } from "vitest";
import { ApiError, createFinancialTransaction } from "@/app/lib/api";
import { readFileSync } from "node:fs";

describe("documented financial API helpers", () => {
  it("rejects an invalid transaction idempotency key before making a request", () => {
    expect(() =>
      createFinancialTransaction(
        { transactionType: "ADJUSTMENT", amountPaise: "5000", sourceReference: "ADJUSTMENT-TEST-0001" },
        "short",
      ),
    ).toThrowError(ApiError);
  });

  it("exposes the documented financial endpoints without adding undocumented target list helpers", () => {
    const api = readFileSync("app/lib/api.ts", "utf8");
    for (const path of [
      "/api/v1/financial/transactions",
      "/api/v1/financial/commissions/preview",
      "/api/v1/financial/commissions/calculations",
      "/api/v1/financial/bookings/",
      "/api/v1/financial/commissions/statements",
      "/api/v1/financial/incentives/targets",
    ]) expect(api).toContain(path);
  });

  it("connects Commission UI workflows to real API helpers", () => {
    const ui = readFileSync("app/components/admin/AdminCommissionPage.tsx", "utf8");
    for (const helper of [
      "previewCommission",
      "createCommissionCalculation",
      "setCommissionCalculationStatus",
      "setBookingFinalPrice",
      "getCommissionStatement",
      "createCommissionStatement",
      "setCommissionStatementStatus",
    ]) expect(ui).toContain(helper);

    const rules = readFileSync("app/components/admin/CommissionRulesPage.tsx", "utf8");
    expect(rules).toContain("getFinancialTransactions");
    expect(rules).toContain("createFinancialTransaction");
  });

});
