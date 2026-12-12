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

export type CreateInOfficeAssociateRegistrationInput = Omit<CreateAssociateRegistrationInput, "proposedRank"> & {
  officeRole: "IN_OFFICE_ASSOCIATE";
};

export type CreateAssociateRegistrationResult = {
  registration: {
    id: string;
    status: string;
    sponsor_account_id: string | null;
    joining_method: string;
    proposed_rank?: string | null;
    proposed_office_role?: string | null;
  };
  sgId: string;
  username: string | null;
  invitationToken?: string;
};

export type AssociateJoiningLink = { linkId: string; token: string; path: string; expiresAt: string | null };
export type ValidatedAssociateJoiningLink = {
  linkId: string;
  expiresAt: string | null;
  sponsor: { displayName: string; sgId: string | null; username: string | null; rank: string | null; officeRole?: string | null };
  allowedRanks: string[];
};

export type CurrentIdentity = {
  id: string;
  auth_user_id: string;
  sg_id: string | null;
  account_type: string;
  office_role: string | null;
  associate_rank: string | null;
  account_status: string;
  display_name: string | null;
  mobile: string | null;
  permissions: string[];
};
export type DashboardJoiningRegistrationInput = Omit<CreateAssociateRegistrationInput, "joiningMethod">;

export type AssociateRegistration = {
  id: string;
  applicant_auth_user_id: string;
  created_by_user_id: string;
  sponsor_account_id: string | null;
  proposed_rank: string | null;
  proposed_office_role?: string | null;
  joining_method: AssociateJoiningMethod;
  status: "PENDING" | "APPROVED" | "REJECTED" | string;
  rejection_reason: string | null;
  decided_by_user_id: string | null;
  decided_at: string | null;
  created_at: string;
};

export type AssociateRegistrationDecisionResult = Pick<AssociateRegistration,
  "id" | "applicant_auth_user_id" | "status" | "joining_method" | "proposed_rank" | "proposed_office_role"
>;

export type AccountSummary = {
  id: string;
  sg_id: string | null;
  username: string | null;
  account_type: string;
  office_role: string | null;
  associate_rank: string | null;
  account_status: string;
  display_name: string;
  mobile: string | null;
  created_at: string;
};

export type AccountDetails = AccountSummary & {
  auth_user_id: string;
  updated_at: string;
};

export type InvitationAccount = {
  sg_id: string | null;
  username: string | null;
  display_name: string;
  account_type?: string;
  office_role?: string | null;
  associate_rank: string | null;
  account_status: string;
};

export type ValidatedInvitation = {
  invitationId: string;
  expiresAt: string;
  account: InvitationAccount;
  registration?: {
    id: string;
    proposed_rank: string | null;
    proposed_office_role: string | null;
  } | null;
  sponsor?: {
    display_name: string;
    associate_rank: string | null;
  } | null;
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

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(path, { method: "GET", credentials: "include", cache: "no-store" });
  const payload: unknown = await response.json().catch(() => null);
  const envelope = isApiEnvelope<T>(payload) ? payload : null;
  if (!response.ok || !envelope?.success) {
    const error = envelope?.error;
    const code = typeof error === "object" && error !== null && typeof error.code === "string" ? error.code : "REQUEST_FAILED";
    const message = typeof error === "object" && error !== null && typeof error.message === "string" ? error.message : typeof error === "string" ? error : "The request could not be completed.";
    throw new ApiError(response.status || 500, code, message);
  }
  if (envelope.data === null) throw new ApiError(500, "INVALID_RESPONSE", "The server returned an invalid response.");
  return envelope.data;
}

async function putJson<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(path, {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const payload: unknown = await response.json().catch(() => null);
  const envelope = isApiEnvelope<T>(payload) ? payload : null;
  if (!response.ok || !envelope?.success) {
    const error = envelope?.error;
    const code = typeof error === "object" && error !== null && typeof error.code === "string" ? error.code : "REQUEST_FAILED";
    const message = typeof error === "object" && error !== null && typeof error.message === "string" ? error.message : typeof error === "string" ? error : "The request could not be completed.";
    throw new ApiError(response.status || 500, code, message);
  }
  if (envelope.data === null) throw new ApiError(500, "INVALID_RESPONSE", "The server returned an invalid response.");
  return envelope.data;
}

export function createAssociateJoiningLink() {
  return postJson<AssociateJoiningLink>("/api/v1/associate-joining-links", {});
}

export function validateAssociateJoiningLink(token: string) {
  return getJson<ValidatedAssociateJoiningLink>(`/api/v1/associate-joining-links?token=${encodeURIComponent(token)}`);
}

export function getAssociateJoiningLink(token: string) {
  return validateAssociateJoiningLink(token);
}

export function getMyIdentity() {
  return getJson<CurrentIdentity>("/api/v1/me");
}

export function submitAssociateJoiningLink(token: string, input: DashboardJoiningRegistrationInput) {
  return putJson<CreateAssociateRegistrationResult>(`/api/v1/associate-joining-links?token=${encodeURIComponent(token)}`, input);
}

export function getAssociateRegistrations(status?: "PENDING" | "APPROVED" | "REJECTED") {
  const query = status ? `?status=${status}` : "";
  return getJson<AssociateRegistration[]>(`/api/v1/associate-registrations${query}`);
}

export function getAccounts() {
  return getJson<AccountSummary[]>("/api/v1/accounts");
}

export function getAccountDetails(accountId: string) {
  return getJson<AccountDetails>(`/api/v1/accounts/${encodeURIComponent(accountId)}`);
}

export function decideAssociateRegistration(id: string, decision: "APPROVED" | "REJECTED", rejectionReason?: string) {
  return postJson<AssociateRegistrationDecisionResult>(`/api/v1/associate-registrations/${encodeURIComponent(id)}/decision`, {
    decision,
    ...(decision === "REJECTED" ? { rejectionReason } : {}),
  });
}

export function validateInvitation(token: string) {
  return getJson<ValidatedInvitation>(`/api/v1/auth/invitation/validate?token=${encodeURIComponent(token)}`);
}

export function acceptInvitation(token: string, password: string) {
  return postJson<{ accountId: string; accountStatus: string }>("/api/v1/auth/invitation", { token, password });
}

export function resendInvitation(accountId: string) {
  return postJson<{ invitationToken: string; expiresAt: string }>("/api/v1/auth/invitation/resend", { accountId });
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

export async function createInOfficeAssociateRegistration(
  input: CreateInOfficeAssociateRegistrationInput,
): Promise<CreateAssociateRegistrationResult> {
  return postJson<CreateAssociateRegistrationResult>("/api/v1/accounts/in-office-associate", input);
}
