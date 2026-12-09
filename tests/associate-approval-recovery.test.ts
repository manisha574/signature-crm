import { describe, expect, it } from "vitest";
import { mayHavePartiallyCommittedApproval } from "@/app/lib/associate-approval-recovery";

describe("associate approval partial-failure detection", () => {
  it.each(["ACCOUNT_LOOKUP_FAILED", "ACCOUNT_UPDATE_FAILED", "SPONSORSHIP_UPDATE_FAILED"])(
    "recognizes %s as a post-decision failure",
    (code) => expect(mayHavePartiallyCommittedApproval({ code })).toBe(true),
  );

  it.each([null, "ACCOUNT_LOOKUP_FAILED", {}, { code: "DECISION_FAILED" }])(
    "does not treat unrelated failures as post-decision errors (%s)",
    (error) => expect(mayHavePartiallyCommittedApproval(error)).toBe(false),
  );
});
