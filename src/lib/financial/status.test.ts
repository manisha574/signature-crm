import { describe, expect, it } from "vitest";
import { canTransitionFinancialStatus } from "./status";
describe("financial status transitions", () => {
  it("allows verification after submission", () => expect(canTransitionFinancialStatus("SUBMITTED", "VERIFIED")).toBe(true));
  it("does not allow paid records to return to approval", () => expect(canTransitionFinancialStatus("PAID", "APPROVED")).toBe(false));
});
