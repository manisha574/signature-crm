const POST_DECISION_FAILURE_CODES = new Set([
  "ACCOUNT_LOOKUP_FAILED",
  "ACCOUNT_UPDATE_FAILED",
  "SPONSORSHIP_UPDATE_FAILED",
]);

/** These errors are emitted after the registration row has already been updated. */
export function mayHavePartiallyCommittedApproval(error: unknown): boolean {
  return typeof error === "object" && error !== null &&
    "code" in error && typeof error.code === "string" &&
    POST_DECISION_FAILURE_CODES.has(error.code);
}
