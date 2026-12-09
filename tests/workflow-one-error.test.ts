import { describe, expect, it } from "vitest";
import { ApiError } from "@/app/lib/api";
import { workflowOneSubmissionError } from "@/app/lib/workflow-one-error";

describe("Workflow 1 registration errors", () => {
  it("shows the safe API message and code for account creation failures", () => {
    expect(workflowOneSubmissionError(new ApiError(409, "ACCOUNT_CREATION_FAILED", "Unable to create the applicant account.")))
      .toBe("Unable to create the applicant account. (ACCOUNT_CREATION_FAILED)");
  });

  it("turns the explicit duplicate-email code into a useful message", () => {
    expect(workflowOneSubmissionError(new ApiError(409, "EMAIL_ALREADY_EXISTS", "Unable to create the applicant account.")))
      .toBe("An account with this email already exists. Check the email and try again.");
  });

  it("preserves response messages for other API failures", () => {
    expect(workflowOneSubmissionError(new ApiError(500, "REGISTRATION_FAILED", "Unable to create the registration.")))
      .toBe("Unable to create the registration. (REGISTRATION_FAILED)");
  });
});
