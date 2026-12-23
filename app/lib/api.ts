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

export type RelationshipAccount = {
  id: string;
  sg_id: string | null;
  username: string | null;
  display_name: string;
  account_type: string;
  associate_rank: string | null;
  account_status: string;
};

export type Relationships = {
  parent: RelationshipAccount | null;
  children: RelationshipAccount[];
};

export type CustomerSummary = {
  id: string;
  sg_id: string | null;
  username: string | null;
  display_name: string;
  mobile: string | null;
  account_status: string;
  created_by_user_id: string | null;
  created_by_sg_id: string | null;
  created_at: string;
};

export type CreateCustomerInput = {
  email: string;
  displayName: string;
  mobile: string;
  password?: string;
};

export type CreateCustomerResult = {
  id: string;
  sg_id: string | null;
  username: string | null;
  account_type: string;
  account_status: string;
  created_by_user_id: string;
  created_by_sg_id: string | null;
};

export type CustomerBooking = {
  id: string;
  associate_account_id: string;
  customer_details: Record<string, unknown>;
  booking_details: Record<string, unknown>;
  booking_amount: number;
  eligible_amount: number;
  payment_status: string;
  booking_status: string;
  created_at: string;
};

export type FinancialConfiguration = {
  id: string;
  version: string;
  effective_from: string;
  effective_to: string | null;
  status: string;
  configuration: Record<string, unknown>;
  created_by_user_id?: string;
  activated_by_user_id?: string | null;
  created_at: string;
  activated_at?: string | null;
};

export type CreateFinancialConfigurationInput = {
  version: string;
  effectiveFrom: string;
  effectiveTo?: string;
  configuration: Record<string, unknown>;
};

export type FinancialTransaction = {
  id: string;
  transaction_type: "PAYMENT" | "COMMISSION" | "PAYOUT" | "REFUND" | "ADJUSTMENT" | "REVERSAL" | "INVESTMENT";
  status: "RECORDED";
  amount_paise: number;
  currency: "INR";
  source_reference: string;
  related_transaction_id: string | null;
  customer_account_id: string | null;
  investor_account_id: string | null;
  associate_account_id: string | null;
  booking_id: string | null;
  created_by_user_id: string;
  created_at: string;
};

export type CreateFinancialTransactionInput = {
  transactionType: FinancialTransaction["transaction_type"];
  amountPaise: string;
  sourceReference: string;
  relatedTransactionId?: string;
  customerAccountId?: string;
  investorAccountId?: string;
  associateAccountId?: string;
  bookingId?: string;
};

export type CommissionPreview = {
  bookingId: string;
  commissionBasePaise: number;
  finalAgreedPricePaise: number;
  configurationVersion: string;
  hierarchySnapshot: Array<Record<string, unknown>>;
  entitlements: Array<Record<string, unknown>>;
};

export type CommissionCalculation = {
  id: string;
  booking_id: string;
  status: string;
  commission_entitlements?: Array<Record<string, unknown>>;
  [key: string]: unknown;
};

export type CommissionStatement = {
  id: string;
  associate_account_id: string;
  period_start: string;
  period_end: string;
  status: string;
  totals?: { amountPaise: number; entryCount: number };
  entries?: Array<Record<string, unknown>>;
  items?: Array<Record<string, unknown>>;
  [key: string]: unknown;
};

export type CommissionTarget = {
  id: string;
  associate_account_id: string;
  project_key: string;
  minimum_booking_amount_paise: string | number;
  period_start: string;
  period_end: string;
  target_plot_count: number;
  incentive_amount_paise: string | number;
  status: string;
  created_at: string;
};

export type CreateCommissionTargetInput = {
  associateAccountId: string;
  projectKey?: string;
  minimumBookingAmountPaise?: string;
  periodStart: string;
  periodEnd: string;
  targetPlotCount: number;
  incentiveAmountPaise?: string;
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

async function postJson<T>(path: string, body: unknown, headers?: Record<string, string>): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json", ...headers },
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

async function patchJson<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(path, {
    method: "PATCH",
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

export function getFinancialConfigurations() {
  return getJson<FinancialConfiguration[]>("/api/v1/financial/configurations");
}

export type FinancialReportSummary = {
  bookingCount: number;
  approvedBookingCount: number;
  bookingValuePaise: number;
  verifiedCollectionsPaise: number;
  commissionGeneratedPaise: number;
  commissionApprovedPaise: number;
  payoutPaidPaise: number;
  refundsPaidPaise: number;
};

export function getFinancialReportSummary() {
  return getJson<FinancialReportSummary>("/api/v1/financial/reports/summary");
}

export function createFinancialConfiguration(input: CreateFinancialConfigurationInput) {
  return postJson<FinancialConfiguration>("/api/v1/financial/configurations", input);
}

export function setFinancialConfigurationStatus(id: string, status: "ACTIVE" | "RETIRED") {
  return patchJson<FinancialConfiguration>(`/api/v1/financial/configurations/${encodeURIComponent(id)}/status`, { status });
}

export function getFinancialTransactions() {
  return getJson<FinancialTransaction[]>("/api/v1/financial/transactions");
}

export function createFinancialTransaction(input: CreateFinancialTransactionInput, idempotencyKey: string) {
  if (!/^[A-Za-z0-9._:-]{16,128}$/.test(idempotencyKey)) {
    throw new ApiError(400, "INVALID_IDEMPOTENCY_KEY", "Idempotency-Key must contain 16–128 letters, numbers, dots, underscores, colons, or hyphens.");
  }
  return postJson<FinancialTransaction>(
    "/api/v1/financial/transactions",
    input,
    { "Idempotency-Key": idempotencyKey },
  );
}

export type SetBookingFinalPriceInput = { finalAgreedPricePaise: string };

export function setBookingFinalPrice(bookingId: string, input: SetBookingFinalPriceInput) {
  return patchJson<{ id: string; final_agreed_price_paise: number; booking_status: string; payment_status: string }>(
    `/api/v1/financial/bookings/${encodeURIComponent(bookingId)}/final-price`,
    input,
  );
}

export type CommissionPreviewInput = { bookingId: string; configurationVersion: string };

export function previewCommission(input: CommissionPreviewInput) {
  return postJson<CommissionPreview>("/api/v1/financial/commissions/preview", input);
}

export type CreateCommissionCalculationInput = {
  bookingId: string;
  configurationVersion: string;
  formulaVersion: string;
};

export function createCommissionCalculation(input: CreateCommissionCalculationInput) {
  return postJson<CommissionCalculation>("/api/v1/financial/commissions/calculations", input);
}

export function setCommissionCalculationStatus(
  id: string,
  input: { status: "VERIFIED" } | { status: "REJECTED"; rejectionReason: string },
) {
  return patchJson<{ id: string; booking_id: string; status: string; verified_by_user_id: string | null; verified_at: string | null; rejection_reason: string | null }>(
    `/api/v1/financial/commissions/calculations/${encodeURIComponent(id)}/status`,
    input,
  );
}

export function getCommissionStatement(accountId: string, from: string, to: string) {
  const params = new URLSearchParams({ from, to });
  return getJson<{ accountId: string; period: { from: string; to: string }; totals: { amountPaise: number; entryCount: number }; entries: Array<Record<string, unknown>> }>(
    `/api/v1/financial/commissions/statements/${encodeURIComponent(accountId)}?${params.toString()}`,
  );
}

export function getCommissionStatementById(id: string) {
  return getJson<CommissionStatement>(
    `/api/v1/financial/commissions/statements/by-id/${encodeURIComponent(id)}`,
  );
}

export type CreateCommissionStatementInput = {
  associateAccountId: string;
  periodStart: string;
  periodEnd: string;
};

export function createCommissionStatement(input: CreateCommissionStatementInput) {
  return postJson<CommissionStatement & { entryCount: number }>(
    "/api/v1/financial/commissions/statements",
    input,
  );
}

export function setCommissionStatementStatus(
  id: string,
  input: { status: "VERIFIED" } | { status: "APPROVED" } | { status: "REJECTED"; rejectionReason: string },
) {
  return patchJson<CommissionStatement>(
    `/api/v1/financial/commissions/statements/${encodeURIComponent(id)}/status`,
    input,
  );
}

export function createCommissionTarget(input: CreateCommissionTargetInput) {
  return postJson<CommissionTarget>("/api/v1/financial/incentives/targets", input);
}

export function getCommissionTargets() {
  return getJson<CommissionTarget[]>("/api/v1/financial/incentives/targets");
}

export type CommissionTargetEvaluation = {
  target: CommissionTarget;
  eligiblePlotCount: number;
  achieved: boolean;
  incentive: Record<string, unknown>;
};

export function evaluateCommissionTarget(id: string) {
  return postJson<CommissionTargetEvaluation>(`/api/v1/financial/incentives/targets/${encodeURIComponent(id)}/evaluate`, { confirmPolicyPending: true });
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

export function getCustomers() {
  return getJson<CustomerSummary[]>("/api/v1/customers");
}

export function createCustomer(input: CreateCustomerInput) {
  return postJson<CreateCustomerResult>("/api/v1/customers", input);
}

export function getCustomerBookings() {
  return getJson<CustomerBooking[]>("/api/v1/customer-bookings");
}

export function getAccountDetails(accountId: string) {
  return getJson<AccountDetails>(`/api/v1/accounts/${encodeURIComponent(accountId)}`);
}

export function getRelationships() {
  return getJson<Relationships>("/api/v1/relationships");
}

export function setAccountStatus(
  accountId: string,
  status: "PENDING_APPROVAL" | "INVITED" | "ACTIVE" | "RESTRICTED" | "REJECTED" | "SUSPENDED" | "DISABLED",
) {
  return patchJson<{ id: string; sg_id: string | null; account_status: string }>(
    `/api/v1/accounts/${encodeURIComponent(accountId)}/status`,
    { status },
  );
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

export type PayoutBatch = {
  id: string;
  status: string;
  total_amount_paise: number;
  created_by_user_id: string;
  verified_by_user_id: string | null;
  approved_by_user_id: string | null;
  created_at: string;
  verified_at: string | null;
  approved_at: string | null;
  rejection_reason: string | null;
};

export type PayoutBatchTransaction = {
  id: string;
  amount_paise: number;
  payment_method: string | null;
  payment_date: string | null;
  external_reference: string | null;
  paid_by_user_id: string | null;
  created_at: string;
};

export type PayoutBatchItem = {
  id: string;
  entitlement_id: string;
  approved_amount_paise: number;
  settled_amount_paise: number;
  created_at: string;
  payout_transactions: PayoutBatchTransaction[] | null;
};

export type PayoutBatchDetail = {
  batch: PayoutBatch;
  items: PayoutBatchItem[];
  reconciliation: {
    approvedAmountPaise: number;
    settledAmountPaise: number;
    outstandingAmountPaise: number;
  };
};

export type PayoutBatchStatusUpdate = {
  status: "VERIFIED" | "APPROVED" | "PAYABLE" | "REJECTED";
  rejectionReason?: string;
};

export type PayoutItemPaymentInput = {
  amountPaise: string;
  paymentDate: string;
  paymentMethod: string;
  externalReference?: string;
};

export type PayoutItemPaymentResult = {
  transaction: PayoutBatchTransaction;
  item: Pick<PayoutBatchItem, "id" | "approved_amount_paise" | "settled_amount_paise"> & {
    batch_id: string;
  };
};

export function getPayoutBatches() {
  return getJson<PayoutBatch[]>("/api/v1/financial/payouts/batches");
}

export function getPayoutBatch(id: string) {
  return getJson<PayoutBatchDetail>(`/api/v1/financial/payouts/batches/${encodeURIComponent(id)}`);
}

export function updatePayoutBatchStatus(id: string, input: PayoutBatchStatusUpdate) {
  return patchJson<PayoutBatch>(`/api/v1/financial/payouts/batches/${encodeURIComponent(id)}/status`, input);
}

export function executePayoutItemPayment(id: string, input: PayoutItemPaymentInput) {
  return postJson<PayoutItemPaymentResult>(`/api/v1/financial/payouts/items/${encodeURIComponent(id)}/pay`, input);
}
