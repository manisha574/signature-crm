export type ApiEnvelope<T> = {
  success: boolean;
  data: T | null;
  error: { code?: string; message?: string } | string | null;
  meta?: unknown;
};

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export type CreateAdminAccountInput = {
  email: string;
  displayName: string;
  password: string;
};

export type CreateAdminAccountResult = {
  sd_id?: string | null;
  account?: { sd_id?: string | null } | null;
};

export type AssociateJoiningMethod = "IN_PERSON" | "ONLINE" | "CUSTOMER_REFERENCE";

export type CreateAssociateRegistrationInput = {
  email: string;
  displayName: string;
  mobile: string;
  proposedRank: string;
  joiningMethod: AssociateJoiningMethod;
  applicantDetails: Record<string, unknown>;
  declarationAccepted: true;
  plotBookingDetails?: Record<string, unknown>;
  customerReferenceDetails?: Record<string, unknown>;
};

export type CreateAssociateRegistrationResult = {
  registration: {
    id: string;
    status: string;
    sponsor_account_id: string | null;
    joining_method: string;
    proposed_rank?: string;
  };
  sgId: string;
  username: string | null;
  invitationToken?: string;
};

function isApiEnvelope<T>(value: unknown): value is ApiEnvelope<T> {
  return typeof value === "object" && value !== null &&
    "success" in value && typeof value.success === "boolean" &&
    "data" in value && "error" in value;
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const payload: unknown = await response.json().catch(() => null);
  const envelope = isApiEnvelope<T>(payload) ? payload : null;

  if (!response.ok || !envelope?.success) {
    const error = envelope?.error;
    const code = typeof error === "object" && error !== null && typeof error.code === "string"
      ? error.code
      : "REQUEST_FAILED";
    const message = typeof error === "object" && error !== null && typeof error.message === "string"
      ? error.message
      : typeof error === "string"
        ? error
        : "The request could not be completed.";
    throw new ApiError(response.status || 500, code, message);
  }
  if (envelope.data === null) throw new ApiError(500, "INVALID_RESPONSE", "The server returned an invalid response.");
  return envelope.data;
}

export async function createAdminAccount(
  input: CreateAdminAccountInput,
): Promise<CreateAdminAccountResult> {
  return postJson<CreateAdminAccountResult>("/api/v1/accounts/admin", {
    email: input.email,
    displayName: input.displayName,
    password: input.password,
  });
}

export async function createAssociateRegistration(
  input: CreateAssociateRegistrationInput,
): Promise<CreateAssociateRegistrationResult> {
  return postJson<CreateAssociateRegistrationResult>("/api/v1/associate-registrations", input);
}
