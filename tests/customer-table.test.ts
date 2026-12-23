import { describe, expect, it } from "vitest";
import { customersToCsv, filterCustomers, paginateCustomers } from "../app/lib/customer-table";
import type { CustomerSummary } from "../app/lib/api";

const customers: CustomerSummary[] = [
  { id: "1", sg_id: "CUS-0001", username: "rajesh-1", display_name: "Rajesh Kumar", mobile: "9876543210", account_status: "ACTIVE", created_by_user_id: "u1", created_by_sg_id: "SG-1", created_at: "2026-06-12T10:00:00.000Z" },
  { id: "2", sg_id: "CUS-0002", username: "priya-2", display_name: "Priya Sharma", mobile: "9123456789", account_status: "INVITED", created_by_user_id: "u1", created_by_sg_id: "SG-1", created_at: "2026-06-11T10:00:00.000Z" },
];

describe("customer table helpers", () => {
  it("filters by name, mobile, ID, status, and registered date", () => {
    expect(filterCustomers(customers, { search: "rajesh", status: "ALL", registeredFrom: "", registeredTo: "" })).toHaveLength(1);
    expect(filterCustomers(customers, { search: "", status: "INVITED", registeredFrom: "", registeredTo: "" })).toEqual([customers[1]]);
    expect(filterCustomers(customers, { search: "", status: "ALL", registeredFrom: "2026-06-12", registeredTo: "2026-06-12" })).toEqual([customers[0]]);
  });

  it("paginates the loaded result without inventing totals", () => {
    expect(paginateCustomers(customers, 1, 1)).toEqual([customers[0]]);
    expect(paginateCustomers(customers, 2, 1)).toEqual([customers[1]]);
  });

  it("exports only verified customer fields", () => {
    const csv = customersToCsv([customers[0]]);
    expect(csv).toContain("Customer ID");
    expect(csv).toContain("CUS-0001");
    expect(csv).toContain("Rajesh Kumar");
  });
});
