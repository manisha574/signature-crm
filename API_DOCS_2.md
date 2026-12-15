# Signature CRM — API Documentation 2

## Phase 2A Financial Foundation APIs

This document describes the Phase 2A backend financial foundation endpoints.

Phase 2A provides financial configuration and transaction-reference foundations only. It does not implement payment verification, commission calculation, payout processing, refund processing, investor commission generation, dashboards, or frontend screens.

## Base URL

### Local development

```text
http://localhost:3000
```

### Endpoint format

```text
http://localhost:3000/api/v1/{resource}
```

The deployed base URL depends on the environment. Replace `http://localhost:3000` with the configured application URL in staging or production.

## Authentication

All Phase 2A endpoints require an authenticated Supabase session.

Authenticate first:

```http
POST http://localhost:3000/api/v1/auth/login
```

Request body:

```json
{
  "identifier": "superadmin@example.com",
  "password": "YourPassword123"
}
```

The login route establishes the Supabase session through response cookies. Postman must preserve those cookies for subsequent requests.

Successful login response:

```json
{
  "success": true,
  "data": {
    "userId": "auth-user-uuid",
    "expiresAt": 1796464133
  },
  "error": null,
  "meta": {}
}
```

An authenticated account must have `account_status` equal to `ACTIVE` or `RESTRICTED`. Financial foundation write operations additionally require a Super Admin account.

## Common response format

Successful responses use:

```json
{
  "success": true,
  "data": {},
  "error": null,
  "meta": {}
}
```

Error responses use:

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message."
  },
  "meta": {}
}
```

## Permissions

| Permission | Purpose | Default roles |
|---|---|---|
| `financial_config.view` | Read financial configuration versions | Super Admin, Admin |
| `financial_config.manage` | Create financial configuration versions | Super Admin |
| `financial_transactions.view` | Read financial transaction references | Super Admin, Admin |
| `financial_transactions.create` | Create financial transaction references | Super Admin |

The API derives the account and actor from the authenticated session. Clients cannot submit a different creator or actor identity.

---

# Financial Configuration APIs

Financial configurations are versioned records used by later commission and financial workflows. Creating a configuration does not activate it. Historical configuration versions must not be overwritten.

## GET `/api/v1/financial/configurations`

### Full URL

```http
GET http://localhost:3000/api/v1/financial/configurations
```

### Authentication

Authenticated account with:

```text
financial_config.view
```

### Headers

```http
Accept: application/json
```

No request body is required.

### Success response

Status:

```text
200 OK
```

Example:

```json
{
  "success": true,
  "data": [
    {
      "id": "3f3c1b40-b3a3-4e46-b1ec-2d87025a0a9d",
      "version": "commission-v1",
      "effective_from": "2026-12-05T00:00:00+00:00",
      "effective_to": null,
      "status": "DRAFT",
      "configuration": {
        "currency": "INR",
        "commissionBase": "FINAL_AGREED_SELLING_PRICE",
        "formulaVersion": "commission-formula-v1"
      },
      "created_by_user_id": "auth-user-uuid",
      "activated_by_user_id": null,
      "created_at": "2026-12-05T10:00:00+00:00",
      "activated_at": null
    }
  ],
  "error": null,
  "meta": {}
}
```

If no configurations exist, `data` is an empty array.

### Error responses

| Status | Code | Meaning |
|---:|---|---|
| 401 | `UNAUTHORIZED` | No valid Supabase session |
| 403 | `FORBIDDEN` | Account lacks `financial_config.view` |
| 403 | `RESTRICTED_ACCESS` | Account status or restricted-access rules block the request |
| 500 | `FINANCIAL_CONFIG_LOOKUP_FAILED` | Configuration lookup failed |

## POST `/api/v1/financial/configurations`

Creates a new draft financial configuration version.

### Full URL

```http
POST http://localhost:3000/api/v1/financial/configurations
```

### Authentication

Authenticated Super Admin with:

```text
financial_config.manage
```

### Headers

```http
Content-Type: application/json
Accept: application/json
```

### Request body

| Field | Type | Required | Rules |
|---|---|---:|---|
| `version` | string | Yes | 1–64 characters; must be unique |
| `effectiveFrom` | ISO datetime string | Yes | Valid datetime |
| `effectiveTo` | ISO datetime string | No | Valid datetime if supplied |
| `configuration` | JSON object | No | Defaults to `{}` |

Example:

```json
{
  "version": "commission-v1",
  "effectiveFrom": "2026-12-05T00:00:00.000Z",
  "configuration": {
    "currency": "INR",
    "commissionBase": "FINAL_AGREED_SELLING_PRICE",
    "formulaVersion": "commission-formula-v1",
    "directRates": {
      "PA": "4.00",
      "SPA": "6.00",
      "TM": "7.00",
      "AGM": "8.00",
      "BM": "8.50",
      "RBM": "8.75",
      "ZBM": "9.00",
      "EBP": null,
      "CBP": null
    },
    "leadershipRates": {
      "SPA": "2.00",
      "TM": "1.00",
      "AGM": "1.00",
      "BM": "0.50",
      "RBM": "0.25",
      "ZBM": "0.25",
      "EBP": "0.25",
      "CBP": "0.25"
    }
  }
}
```

`EBP` and `CBP` direct commission rates must remain `null` until approved business values exist. The endpoint stores the supplied configuration; it does not calculate or generate commissions.

### Success response

Status:

```text
201 Created
```

```json
{
  "success": true,
  "data": {
    "id": "3f3c1b40-b3a3-4e46-b1ec-2d87025a0a9d",
    "version": "commission-v1",
    "effective_from": "2026-12-05T00:00:00+00:00",
    "effective_to": null,
    "status": "DRAFT",
    "configuration": {
      "currency": "INR",
      "commissionBase": "FINAL_AGREED_SELLING_PRICE",
      "formulaVersion": "commission-formula-v1"
    },
    "created_at": "2026-12-05T10:00:00+00:00"
  },
  "error": null,
  "meta": {}
}
```

### Error responses

| Status | Code | Meaning |
|---:|---|---|
| 400 | `INVALID_REQUEST` | Invalid body, version, or datetime |
| 401 | `UNAUTHORIZED` | No valid Supabase session |
| 403 | `FORBIDDEN` | Caller is not an authorized Super Admin |
| 409 | `FINANCIAL_CONFIG_VERSION_EXISTS` | Version already exists |
| 500 | `FINANCIAL_CONFIG_CREATE_FAILED` | Database insert failed |

## PATCH `/api/v1/financial/configurations/:id/status`

Activates or retires a configuration. Only Super Admin can perform this operation. A configuration can move from `DRAFT` to `ACTIVE` or `RETIRED`, and from `ACTIVE` to `RETIRED`. Retired configurations are immutable. Only one configuration can be active at a time.

### Full URL

```http
PATCH http://localhost:3000/api/v1/financial/configurations/{configurationId}/status
```

### Headers

```http
Content-Type: application/json
Accept: application/json
```

### Body

```json
{
  "status": "ACTIVE"
}
```

or:

```json
{
  "status": "RETIRED"
}
```

### Success response

Status:

```text
200 OK
```

The response contains the updated configuration and activation metadata. Activation writes `activated_by_user_id` and `activated_at`.

### Error responses

| Status | Code | Meaning |
|---:|---|---|
| 400 | `INVALID_REQUEST` | Status is not `ACTIVE` or `RETIRED` |
| 401 | `UNAUTHORIZED` | No valid Supabase session |
| 403 | `FORBIDDEN` | Caller is not an authorized Super Admin |
| 404 | `NOT_FOUND` | Configuration does not exist |
| 409 | `ACTIVE_CONFIGURATION_EXISTS` | Another configuration is already active |
| 409 | `INVALID_STATUS_TRANSITION` | Configuration cannot make the requested transition |
| 500 | `FINANCIAL_CONFIG_STATUS_UPDATE_FAILED` | Status update failed |

---

# Financial Transaction APIs

Financial transactions are foundation references for future payments, commissions, payouts, refunds, adjustments, reversals, and investments. Phase 2A records a transaction as `RECORDED`; it does not verify, approve, pay, reverse, or reconcile it.

## Money representation

Amounts are represented as integer paise strings in request payloads.

| Amount | `amountPaise` |
|---:|---:|
| ₹1,000 | `"100000"` |
| ₹10,000.50 | `"1000050"` |
| ₹1,00,000 | `"10000000"` |

Do not send floating-point rupee amounts. The database stores `amount_paise` as a non-negative integer and uses `INR` as the currency.

## GET `/api/v1/financial/transactions`

### Full URL

```http
GET http://localhost:3000/api/v1/financial/transactions
```

### Authentication

Authenticated account with:

```text
financial_transactions.view
```

### Success response

Status:

```text
200 OK
```

The endpoint returns up to 100 newest transactions.

```json
{
  "success": true,
  "data": [
    {
      "id": "5f6d14d1-63d2-4fb5-8d37-8c0788a56f30",
      "transaction_type": "PAYMENT",
      "status": "RECORDED",
      "amount_paise": 10000000,
      "currency": "INR",
      "source_reference": "PAYMENT-2026-0001",
      "related_transaction_id": null,
      "customer_account_id": null,
      "investor_account_id": null,
      "associate_account_id": null,
      "booking_id": null,
      "created_by_user_id": "auth-user-uuid",
      "created_at": "2026-12-05T10:20:00+00:00"
    }
  ],
  "error": null,
  "meta": {}
}
```

### Error responses

| Status | Code | Meaning |
|---:|---|---|
| 401 | `UNAUTHORIZED` | No valid Supabase session |
| 403 | `FORBIDDEN` | Account lacks `financial_transactions.view` |
| 500 | `FINANCIAL_TRANSACTION_LOOKUP_FAILED` | Transaction lookup failed |

## POST `/api/v1/financial/transactions`

Creates a foundation transaction reference. A unique source reference and idempotency key are required to prevent duplicate records.

### Full URL

```http
POST http://localhost:3000/api/v1/financial/transactions
```

### Authentication

Authenticated Super Admin with:

```text
financial_transactions.create
```

### Headers

```http
Content-Type: application/json
Accept: application/json
Idempotency-Key: payment-reference-2026-0001
```

The `Idempotency-Key` must contain 16–128 safe characters. It is scoped to financial transaction creation.

### Request body

| Field | Type | Required | Rules |
|---|---|---:|---|
| `transactionType` | enum | Yes | `PAYMENT`, `COMMISSION`, `PAYOUT`, `REFUND`, `ADJUSTMENT`, `REVERSAL`, or `INVESTMENT` |
| `amountPaise` | string | Yes | Non-negative integer string |
| `sourceReference` | string | Yes | 1–160 characters; unique per transaction type |
| `relatedTransactionId` | UUID | No | Existing related transaction |
| `customerAccountId` | UUID | No | Existing customer account |
| `investorAccountId` | UUID | No | Existing investor account |
| `associateAccountId` | UUID | No | Existing associate account |
| `bookingId` | UUID | No | Existing customer booking |

Example payment reference:

```json
{
  "transactionType": "PAYMENT",
  "amountPaise": "10000000",
  "sourceReference": "PAYMENT-2026-0001"
}
```

Example booking-linked payment reference:

```json
{
  "transactionType": "PAYMENT",
  "amountPaise": "2500000",
  "sourceReference": "BOOKING-PAYMENT-2026-0001",
  "bookingId": "booking-uuid"
}
```

Example adjustment reference:

```json
{
  "transactionType": "ADJUSTMENT",
  "amountPaise": "5000",
  "sourceReference": "ADJUSTMENT-2026-0001",
  "relatedTransactionId": "original-transaction-uuid"
}
```

### Success response

Status:

```text
201 Created
```

```json
{
  "success": true,
  "data": {
    "id": "5f6d14d1-63d2-4fb5-8d37-8c0788a56f30",
    "transaction_type": "PAYMENT",
    "status": "RECORDED",
    "amount_paise": 10000000,
    "currency": "INR",
    "source_reference": "PAYMENT-2026-0001",
    "related_transaction_id": null,
    "customer_account_id": null,
    "investor_account_id": null,
    "associate_account_id": null,
    "booking_id": null,
    "created_by_user_id": "auth-user-uuid",
    "created_at": "2026-12-05T10:20:00+00:00"
  },
  "error": null,
  "meta": {}
}
```

### Error responses

| Status | Code | Meaning |
|---:|---|---|
| 400 | `IDEMPOTENCY_KEY_REQUIRED` | Header is missing |
| 400 | `INVALID_IDEMPOTENCY_KEY` | Header is outside the allowed format |
| 400 | `INVALID_REQUEST` | Invalid body or amount |
| 401 | `UNAUTHORIZED` | No valid Supabase session |
| 403 | `FORBIDDEN` | Caller is not an authorized Super Admin |
| 409 | `REQUEST_IN_PROGRESS` | Idempotency key is already reserved |
| 409 | `IDEMPOTENCY_KEY_REUSED` | Same key was used with different request data |
| 409 | `FINANCIAL_TRANSACTION_EXISTS` | Same transaction source already exists |
| 500 | `IDEMPOTENCY_LOOKUP_FAILED` | Idempotency lookup failed |
| 500 | `IDEMPOTENCY_RESERVATION_FAILED` | Idempotency reservation failed |
| 500 | `FINANCIAL_TRANSACTION_CREATE_FAILED` | Transaction insert failed |

## Idempotency behavior

### Same request replay

Repeat the request with the same `Idempotency-Key` and identical body.

Expected result:

```text
200 OK
```

The original transaction is returned and no duplicate is created.

### Same key with different body

Reusing a key with a different payload returns:

```text
409 Conflict
```

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "IDEMPOTENCY_KEY_REUSED",
    "message": "Idempotency-Key was used with different request data."
  },
  "meta": {}
}
```

### Duplicate source reference

Use a new idempotency key with an existing `transactionType` and `sourceReference`. The database uniqueness constraint rejects the duplicate with:

```text
409 FINANCIAL_TRANSACTION_EXISTS
```

---

# Authorization and security testing

## No session

Call any Phase 2A endpoint without authentication cookies.

Expected:

```text
401 UNAUTHORIZED
```

## Associate, Customer, or Investor access

These account types must not create financial configuration or foundation transactions.

Expected:

```text
403 FORBIDDEN
```

## Admin access

Admin may read configurations and transaction references where the permission is enabled, but cannot create financial configurations or foundation transactions.

## Super Admin access

Super Admin may read and create Phase 2A foundation records. The authenticated actor is always recorded from the session and cannot be supplied by the client.

# Postman test sequence

1. `POST http://localhost:3000/api/v1/auth/login`
2. `GET http://localhost:3000/api/v1/me`
3. `GET http://localhost:3000/api/v1/financial/configurations`
4. `POST http://localhost:3000/api/v1/financial/configurations`
5. `GET http://localhost:3000/api/v1/financial/configurations`
6. `GET http://localhost:3000/api/v1/financial/transactions`
7. `POST http://localhost:3000/api/v1/financial/transactions`
8. Repeat the transaction request with the same idempotency key
9. Reuse the same key with a changed body
10. Use a new key with a duplicate source reference
11. Test requests without cookies and with a non-Super Admin account

# Phase 2A scope limitations

The following endpoints are intentionally not part of this document because they are not implemented in Phase 2A:

- Customer payment verification
- Commission calculation and generation
- Commission verification or approval
- Commission statements
- Payout batches and payout execution
- Refunds and cancellation processing
- Investor sponsor commission generation
- Financial dashboards and exports

Those workflows require later Phase 2 modules and additional confirmed business policies.

---

# Phase 2C Commission Statements and Incentive Foundations

## GET `/api/v1/financial/commissions/statements/:accountId`

Returns a statement derived from underlying commission entitlements for the requested period. Associates may view their own statement; Super Admin may view any statement.

```http
GET http://localhost:3000/api/v1/financial/commissions/statements/{accountId}?from=2026-12-01&to=2026-12-31
```

The response contains period totals and source-linked entries. Statement totals are not stored as an independent source of truth.

## GET `/api/v1/financial/commissions/statements/by-id/:id`

Returns one statement with its source-linked entitlement items, status, approval metadata, and derived totals.

```http
GET http://localhost:3000/api/v1/financial/commissions/statements/by-id/{statementId}
```

## POST `/api/v1/financial/incentives/targets`

Creates a six-month target assignment foundation. The default incentive amount is `300000` paise (₹3,000). Actual incentive generation remains `PENDING_POLICY` until eligible-plot, cancellation, and target-completion timing rules are approved.

```http
POST http://localhost:3000/api/v1/financial/incentives/targets
Content-Type: application/json
```

```json
{
  "associateAccountId": "associate-account-uuid",
  "periodStart": "2026-07-01",
  "periodEnd": "2026-12-31",
  "targetPlotCount": 10
}

## POST `/api/v1/financial/incentives/targets/:id/evaluate`

Counts approved and verified bookings for the target period and creates an incentive evaluation. One approved/verified booking is currently treated as one eligible plot for evaluation. Because cancellation and post-target eligibility rules remain open, the record is stored as `PENDING_POLICY` and cannot become payable automatically.

```http
POST http://localhost:3000/api/v1/financial/incentives/targets/{targetId}/evaluate
Content-Type: application/json
```

```json
{
  "confirmPolicyPending": true
}
```

The response includes `eligiblePlotCount`, `achieved`, and the pending-policy incentive record.

## POST `/api/v1/financial/commissions/statements`

Generates a statement from commission entitlement records for an associate and period. It does not calculate independent totals.

```http
POST http://localhost:3000/api/v1/financial/commissions/statements
Content-Type: application/json
```

```json
{
  "associateAccountId": "associate-account-uuid",
  "periodStart": "2026-12-01",
  "periodEnd": "2026-12-31"
}
```

Statements start as `GENERATED` and are populated with source entitlement links.

## PATCH `/api/v1/financial/commissions/statements/:id/status`

Accounts Admin can verify or reject a generated statement. Super Admin can approve a verified statement; approval locks it.

```json
{
  "status": "VERIFIED"
}
```

Super Admin approval uses:

```json
{
  "status": "APPROVED"
}

---

# Phase 2D Payment Ledger Foundation

## POST `/api/v1/financial/payments`

Records a customer payment for authorized office verification. Associates cannot record or verify payments. The payment starts as `PENDING_VERIFICATION` and requires an `Idempotency-Key` header.

```http
POST http://localhost:3000/api/v1/financial/payments
Content-Type: application/json
Idempotency-Key: payment-ledger-2026-0001
```

```json
{
  "bookingId": "booking-uuid",
  "customerAccountId": "customer-account-uuid",
  "amountPaise": "10000000",
  "paymentDate": "2026-12-13",
  "paymentMethod": "BANK_TRANSFER",
  "externalReference": "UTR-20261213-0001",
  "proofMetadata": {
    "documentReference": "proof-file-reference"
  }
}
```

## GET `/api/v1/financial/payments`

Returns up to 100 newest payment records for authorized payment viewers. Proof metadata is excluded from this list response.

## PATCH `/api/v1/financial/payments/:id/status`

Authorized Accounts Admin or Super Admin verifies or rejects a payment. Rejection requires a reason.

Verify:

```json
{
  "status": "VERIFIED"
}
```

Reject:

```json
{
  "status": "REJECTED",
  "rejectionReason": "Payment reference could not be confirmed."
}
```

Payment correction, reversal, receipts, instalments, and outstanding-balance workflows remain separate follow-up work.

## Phase 2G Reporting APIs

```http
GET /api/v1/financial/reports/summary
GET /api/v1/financial/reports/reconciliation
GET /api/v1/financial/reports/export?type=payments
GET /api/v1/financial/reports/export?type=payouts
GET /api/v1/financial/reports/export?type=refunds
```

Global reports and exports are currently restricted to Super Admin. They read authoritative financial tables and return CSV for supported transaction types.

---

# Phase 2E Payout APIs

```http
POST  /api/v1/financial/payouts/batches
GET   /api/v1/financial/payouts/batches
GET   /api/v1/financial/payouts/batches/:id
PATCH /api/v1/financial/payouts/batches/:id/status
POST  /api/v1/financial/payouts/items/:id/pay
```

Payout creation selects only approved/payable commission entitlements. Batch approval prevents self-approval. Payment execution supports partial amounts and preserves the outstanding balance. A batch becomes `PAID` only when every item is fully settled. Payout authority is temporarily restricted to Super Admin pending business confirmation of Accounts Admin stage permissions.

Additional Phase 2D endpoints:

```http
GET  /api/v1/financial/payments/:id
POST /api/v1/financial/payments/:id/reverse
POST /api/v1/financial/payments/:id/receipt
POST /api/v1/financial/bookings/:id/installments
GET  /api/v1/financial/bookings/:id/installments
GET  /api/v1/financial/bookings/:id/ledger
```

Payment proof detail is restricted to authorized office users. Reversal is Super Admin-only and creates a linked reversal transaction. Ledger responses include verified collections and outstanding paise; no interest, late-fee, or penalty calculations are performed.
```
```

---

# Phase 2B Commission Calculation APIs

Phase 2B calculates direct and leadership commission from an approved, verified booking and an active configuration version. The engine calculates commission against the verified eligible payment received, while preserving the final agreed selling price as a separate historical snapshot.

## PATCH `/api/v1/financial/bookings/:id/final-price`

Sets the canonical final agreed selling price for a booking. Only Super Admin can perform this foundation operation.

```http
PATCH http://localhost:3000/api/v1/financial/bookings/{bookingId}/final-price
Content-Type: application/json
```

Body:

```json
{
  "finalAgreedPricePaise": "100000000"
}
```

The value must be a positive integer string. The booking must later be approved and payment verified before commission generation.

Success: `200 OK`

```json
{
  "success": true,
  "data": {
    "id": "booking-uuid",
    "final_agreed_price_paise": 100000000,
    "booking_status": "APPROVED",
    "payment_status": "VERIFIED"
  },
  "error": null,
  "meta": {}
}
```

## POST `/api/v1/financial/commissions/calculations`

Generates one direct entitlement and one leadership entitlement for each active upline with an approved leadership rate.

```http
POST http://localhost:3000/api/v1/financial/commissions/calculations
Content-Type: application/json
```

Body:

```json
{
  "bookingId": "booking-uuid",
  "configurationVersion": "commission-v1",
  "formulaVersion": "commission-formula-v1"
}
```

Requirements:

- Caller is Super Admin.
- Booking status is `APPROVED`.
- Payment status is `VERIFIED`.
- Final agreed price is set.
- Direct seller is an active Associate.
- Configuration version is active.
- Direct seller has an approved direct rate.
- All existing active upline relationships resolve to active accounts. Inactive-upline handling is intentionally blocked pending business approval.

Success: `201 Created`. The response contains the calculation header and its `commission_entitlements`.

Important errors:

| Status | Code | Meaning |
|---:|---|---|
| 400 | `BOOKING_NOT_QUALIFIED` | Booking is not approved and verified |
| 400 | `FINAL_PRICE_REQUIRED` | Final agreed price is missing |
| 400 | `CONFIGURATION_NOT_ACTIVE` | Configuration version is not active |
| 400 | `DIRECT_RATE_NOT_APPROVED` | Direct seller rate is unresolved, including EBP/CBP |
| 400 | `INACTIVE_UPLINE_POLICY_PENDING` | Upline policy has not been approved |
| 409 | `COMMISSION_ALREADY_GENERATED` | Same booking/formula/configuration was already calculated |

The database function and unique constraints prevent duplicate calculation requests. Payout and payment eligibility are separate later workflows.

## PATCH `/api/v1/financial/commissions/calculations/:id/status`

Super Admin verifies or rejects a generated commission calculation. The update is conditional on the calculation still being `GENERATED`, so concurrent decisions cannot overwrite one another.

```http
PATCH http://localhost:3000/api/v1/financial/commissions/calculations/{calculationId}/status
Content-Type: application/json
```

Verify:

```json
{
  "status": "VERIFIED"
}
```

Reject:

```json
{
  "status": "REJECTED",
  "rejectionReason": "Source booking requires correction."
}
```

Rejected calculations retain their records and reason. They are not silently regenerated or deleted.

## POST `/api/v1/financial/commissions/preview`

Returns a read-only commission breakdown without creating calculation or entitlement records.

```http
POST http://localhost:3000/api/v1/financial/commissions/preview
Content-Type: application/json
```

Body:

```json
{
  "bookingId": "booking-uuid",
  "configurationVersion": "commission-v1"
}
```

The same booking, seller, eligible-payment, final-price, active-configuration, and direct-rate rules as calculation generation apply. The response includes `commissionBasePaise`, `finalAgreedPricePaise`, `hierarchySnapshot`, and `entitlements`. A preview does not create audit or financial records. Inactive uplines are returned as `ON_HOLD`; unavailable leadership rates are returned as `RETAINED_BY_COMPANY`.
