import { describe, expect, it } from "vitest";
import {
  associateFormDraftKey,
  clearAssociateFormDraft,
  readAssociateFormDraft,
  saveAssociateFormDraft,
} from "@/app/lib/associate-form-draft";
import type { AssociateFormValues } from "@/app/lib/associate-form-validation";

class MemoryStorage {
  private values = new Map<string, string>();
  getItem(key: string) { return this.values.get(key) ?? null; }
  setItem(key: string, value: string) { this.values.set(key, value); }
  removeItem(key: string) { this.values.delete(key); }
}

const values: AssociateFormValues = {
  fullName: "Applicant Name", mobile: "9876543210", email: "applicant@example.test", rank: "PA",
  dateOfBirth: "1990-01-01", gender: "Female", maritalStatus: "Single", profession: "Business", parentName: "Parent Name",
  address: "Private address", city: "Bengaluru", district: "Bengaluru Urban", state: "Karnataka", pinCode: "560001",
  pan: "ABCDE1234F", aadhaar: "123456789012", project: "Eco Vista", plotNumber: "E-014", edc: "12", plc: "13",
  plotValue: "100", bookingAmount: "50", paymentMode: "UPI", transactionId: "private-reference",
};

describe("Add Associate refresh draft", () => {
  it("restores the current form draft while excluding high-risk identity and payment fields", () => {
    const storage = new MemoryStorage();
    const key = associateFormDraftKey("joining-token", "sponsor-id");
    saveAssociateFormDraft(storage as unknown as Storage, key, values, true);

    const draft = readAssociateFormDraft(storage as unknown as Storage, key);

    expect(draft).toEqual({
      values: {
        fullName: "Applicant Name", mobile: "9876543210", email: "applicant@example.test", rank: "PA",
        gender: "Female", maritalStatus: "Single", profession: "Business", parentName: "Parent Name",
        city: "Bengaluru", district: "Bengaluru Urban", state: "Karnataka", pinCode: "560001",
        project: "Eco Vista", plotNumber: "E-014",
      },
      declaration: true,
    });
    expect(storage.getItem(key)).not.toContain("123456789012");
    expect(storage.getItem(key)).not.toContain("ABCDE1234F");
    expect(storage.getItem(key)).not.toContain("private-reference");
  });

  it("scopes drafts by Workflow 1 link or Workflow 2 sponsor and supports clearing", () => {
    const workflowOne = associateFormDraftKey("token-one");
    expect(associateFormDraftKey("token-one")).toBe(workflowOne);
    expect(associateFormDraftKey("token-two")).not.toBe(workflowOne);
    expect(associateFormDraftKey(undefined, "sponsor-one")).not.toBe(associateFormDraftKey(undefined, "sponsor-two"));

    const storage = new MemoryStorage();
    saveAssociateFormDraft(storage as unknown as Storage, workflowOne, values, false);
    clearAssociateFormDraft(storage as unknown as Storage, workflowOne);
    expect(readAssociateFormDraft(storage as unknown as Storage, workflowOne)).toBeNull();
  });

  it("ignores malformed stored drafts", () => {
    const storage = new MemoryStorage();
    storage.setItem("draft", "not-json");
    expect(readAssociateFormDraft(storage as unknown as Storage, "draft")).toBeNull();
  });
});
