import { ApiError } from "./api";

/** Formats safe API errors for Workflow 1 without exposing server internals. */
export function workflowOneSubmissionError(error: ApiError): string {
  if (error.code === "EMAIL_ALREADY_EXISTS") {
    return "An account with this email already exists. Check the email and try again.";
  }

  const message = error.message.trim();
  if (!message) return "Unable to submit your registration. Please try again.";

  return error.code && error.code !== "REQUEST_FAILED"
    ? `${message} (${error.code})`
    : message;
}
