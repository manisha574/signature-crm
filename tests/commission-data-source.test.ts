import { describe, expect, it } from "vitest";
import {
  commissionDataSourceError,
  resolveCommissionDataSource,
} from "@/app/lib/commission-data-source";

describe("Commission & Payouts data-source selection", () => {
  const demo = [{ id: "demo-1" }];

  it("uses API records without adding demo records", () => {
    const live = [{ id: "live-1" }];

    expect(resolveCommissionDataSource(live, demo)).toEqual({
      status: "ready",
      source: "live",
      records: live,
    });
  });

  it("uses demo fixtures only after a successful empty response", () => {
    expect(resolveCommissionDataSource([], demo)).toEqual({
      status: "ready",
      source: "demo",
      records: demo,
    });
  });

  it("keeps API failures in an error state instead of substituting fixtures", () => {
    expect(commissionDataSourceError(new Error("network unavailable"), "request failed")).toEqual({
      status: "error",
      message: "network unavailable",
    });
  });
});
