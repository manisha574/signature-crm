import { describe, expect, it } from "vitest";
import { parseMoneyPaise, serializeMoneyPaise } from "./money";
describe("money", () => {
  it("uses integer paise and decimal serialization", () => {
    expect(parseMoneyPaise("1000000.5")).toBe(BigInt(100000050));
    expect(serializeMoneyPaise(BigInt(100000050))).toBe("1000000.50");
  });
  it("rejects negative and over-precise values", () => {
    expect(() => parseMoneyPaise("-1")).toThrow();
    expect(() => parseMoneyPaise("1.001")).toThrow();
  });
});
