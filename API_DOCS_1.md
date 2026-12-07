# Signature CRM Backend API Documentation

This document describes route handlers that exist in the repository. It does not present planned routes as implemented.

## Current Associate access SOP (authoritative)

After invitation/password setup, every Associate account enters `RESTRICTED` status. The frontend must use the filtered `permissions` returned by `/api/v1/me` or `/api/v1/permissions` to show only the available capabilities:

- Dashboard access.
- Payment/plot-booking submission through `POST /api/v1/customer-bookings`.
- Associate creation through `POST /api/v1/associate-registrations` only when the user's rank/role allows the requested child rank.

Customer and Investor creation are not available to a restricted Associate under the current backend gate. A submitted booking, entered UTR, or unverified payment does not unlock access. Admin approval of the booking is required, and the verified booking amount must be at least `MINIMUM_ASSOCIATE_BOOKING_AMOUNT` (default `11000`). Only then does the backend change the Associate status to `ACTIVE` and expose the full permission set. The 4% contribution row is retained for the ledger but is not itself the unlock condition.

For frontend routing, treat `403 RESTRICTED_ACCESS` as a payment-required state and redirect the user to the payment/booking page. Do not infer access from rank or frontend state; use the backend permissions response.

## Integration conventions

Local base URL: `http://localhost:3000`. API version prefix: `/api/v1`. JSON requests use `Content-Type: application/json`. Same-origin cookie authentication is the verified mechanism; use `credentials: "include"`. Responses use:

```json
{ "success": true, "data": {}, "error": null, "meta": {} }
```

Errors use `{ "success": false, "data": null, "error": { "code": "...", "message": "..." }, "meta": {} }`. List routes currently cap results at 100. Registration and audit routes support simple filters. No cursor pagination, CORS configuration, middleware, or realtime contract is committed.

## Authentication

### `POST /api/v1/auth/login`

Public endpoint. Body: `{ "identifier": "Sahil.00001", "password": "FakePass123!" }`. `identifier` and `password` must be non-empty strings. If the identifier contains `@`, it is treated as an email; otherwise the route looks up a non-Super-Admin username and resolves its Auth email server-side. The route applies five attempts per IP per 60 seconds through the distributed rate-limit helper.

Success `200`:

```json
{
  "success": true,
  "data": { "userId": "auth-user-uuid", "expiresAt": 1796035200 },
  "error": null,
  "meta": {}
}
```

The Supabase SSR client writes the session cookies. Errors: `400 INVALID_REQUEST`, `401 INVALID_CREDENTIALS`, `429 RATE_LIMITED`.

### `POST /api/v1/auth/logout`

No body. It reads the current cookie session, writes `LOGOUT` when a user exists, calls Supabase `signOut`, and returns `200` with `data: null`. It does not require an active account and is safe to call when already logged out.

### `GET /api/v1/auth/session`

No body. Reads the Supabase cookie session. Success `200` returns `{ expiresAt, userId }`; missing/invalid session returns `401 UNAUTHORIZED`. This endpoint checks Auth session existence, not the `public.accounts.account_status`.

### `PATCH /api/v1/auth/password`

Authenticated cookie session required. Body: `{ "password": "NewFakePass123!" }`; password must be a string of at least 8 characters. Supabase updates the password. Success is `200` with `data: null`; invalid body is `400 INVALID_REQUEST`, missing user `401 UNAUTHORIZED`, and Supabase update failure `400 PASSWORD_UPDATE_FAILED`.

### `POST /api/v1/auth/password-recovery`

Public endpoint. Body: `{ "email": "user@example.test" }`. The route allows three requests per IP per 300 seconds, calls Supabase `resetPasswordForEmail`, writes `PASSWORD_RECOVERY_REQUESTED`, and returns `200` with `data: null` regardless of whether the address is registered. Invalid body is `400 INVALID_REQUEST`; rate limit is `429 RATE_LIMITED`.

### `GET /api/v1/auth/invitation/validate`

Public endpoint. Query parameter `token` is required. The plaintext token is SHA-256 hashed for lookup. The route verifies token existence, expiry, `used_at`, `revoked_at`, and linked account status `INVITED`.

Success `200`:

```json
{
  "invitationId": "invitation-uuid",
  "expiresAt": "2026-12-01T10:00:00.000Z",
  "account": {
    "sg_id": "SG000123",
    "username": "Asha.00123",
    "display_name": "Asha Kumar",
    "account_status": "INVITED"
  }
}
```

Invalid or expired tokens return `400 INVALID_INVITATION`. This endpoint does not consume the token.

### `POST /api/v1/auth/invitation`

Public endpoint. Body: `{ "token": "<plaintext invitation token>", "password": "NewFakePass123!" }`; token minimum length is 32 and password length is 8–128. The route looks up the SHA-256 token hash, rejects expired/used/revoked/not-ready invitations, updates the linked Auth password, conditionally marks the invitation used, activates the linked `INVITED` account, writes `INVITATION_CONSUMED`, and returns `200` with `{ accountId }`.

Errors: `400 INVALID_REQUEST`, `400 INVALID_INVITATION`, `400 INVITATION_EXPIRED`, `400 PASSWORD_SETUP_FAILED`, `409 INVITATION_NOT_READY`, or `409 INVITATION_ALREADY_USED`. The conditional `used_at IS NULL AND revoked_at IS NULL` update prevents two successful token claims at the database-update step.

`POST /api/v1/auth/login` accepts `{ "identifier": string, "password": string }`. Super Admin must log in with email; non-Super Admin users can log in with generated username such as `Sahil.00001` or email. Success is `200` with `{ userId, expiresAt }`; malformed requests are `400`, invalid credentials `401`, and the IP limit `429`.

`GET /api/v1/auth/session` returns `{ expiresAt, userId }` or `401`. `POST /api/v1/auth/logout` signs out the cookie session. `PATCH /api/v1/auth/password` accepts `{ password }` with minimum length 8. `POST /api/v1/auth/password-recovery` accepts `{ email }`, is rate limited, and returns an empty success response without revealing account existence.

`GET /api/v1/auth/invitation/validate?token=<plaintext>` validates a single-use invitation. `POST /api/v1/auth/invitation` accepts `{ token, password }` with password length 8–128, atomically claims an unused invitation before setting the Auth password, and changes an invited Associate to `RESTRICTED` or another invited account to `ACTIVE`. If password setup fails, the conditional rollback releases the token claim. `POST /api/v1/auth/invitation/resend` accepts `{ accountId }` and requires `users.create`; it revokes active invitations and creates a new token. `POST /api/v1/auth/invitation/revoke` accepts `{ invitationId }` and requires `users.create`. Resend and Associate-registration expiry are configurable through `INVITATION_EXPIRY_HOURS`, defaulting to 24. Invalid/expired/revoked/used/not-ready tokens return `400` or `409` as implemented.

Supabase Auth handles password hashing/session tokens. The server uses SSR cookies; never expose `SUPABASE_SECRET_KEY` or any server-only variable to browser code.

## Identity and permissions

Account types: `OFFICE`, `ASSOCIATE`, `CUSTOMER`, `INVESTOR`.

Office roles: `SUPER_ADMIN`, `ADMIN`, `IN_OFFICE_ASSOCIATE`.

Associate ranks: `PA`, `SPA`, `TM`, `AGM`, `BM`, `RBM`, `ZBM`, `EBP`, `CBP`.

Statuses: `PENDING_APPROVAL`, `INVITED`, `ACTIVE`, `RESTRICTED`, `REJECTED`, `SUSPENDED`, `DISABLED`.

Rank matrix: PA creates none; SPA creates PA; TM creates PA/SPA; AGM creates PA/SPA/TM; BM creates PA/SPA/TM/AGM; RBM creates through BM; ZBM creates through RBM; EBP creates through ZBM; CBP creates through EBP. Permanent IDs are database-generated `SG` IDs. Non-Super-Admin usernames are generated from the first display-name token plus the last five SG digits, e.g. `Sahil.00001`.

Super Admin receives all configured permissions. Admin receives operational account/registration/customer/investor permissions. Field ranks receive dashboard/report/payment/customer/investor permissions; SPA and above receive associate creation. Parent/child visibility uses `associates.view_downline` and `associates.view_parent`. Restricted accounts are allowed only `customers.create` by the current authorization helper.

## Endpoint inventory

| Method   | Path                                           | Auth/permission                     | Status              |
| -------- | ---------------------------------------------- | ----------------------------------- | ------------------- |
| POST     | `/api/v1/auth/login`                           | public, IP rate limit               | implemented         |
| POST     | `/api/v1/auth/logout`                          | cookie session optional             | implemented         |
| GET      | `/api/v1/auth/session`                         | cookie session                      | implemented         |
| PATCH    | `/api/v1/auth/password`                        | authenticated                       | implemented         |
| POST     | `/api/v1/auth/password-recovery`               | public, IP rate limit               | implemented         |
| GET      | `/api/v1/auth/invitation/validate`             | public token                        | implemented         |
| POST     | `/api/v1/auth/invitation`                      | public token                        | implemented         |
| POST     | `/api/v1/auth/invitation/resend`               | `users.create`                      | implemented         |
| POST     | `/api/v1/auth/invitation/revoke`               | `users.create`                      | implemented         |
| GET      | `/api/v1/me`                                   | active/restricted session           | implemented         |
| GET      | `/api/v1/permissions`                          | `dashboard.view`                    | implemented         |
| GET/POST | `/api/v1/accounts`                             | `users.view`/`users.create`         | partial             |
| GET/POST | `/api/v1/customers`                            | `customers.view`/`customers.create` | implemented/partial |
| GET/POST | `/api/v1/investors`                            | `investors.view`/`investors.create` | implemented/partial |
| POST     | `/api/v1/accounts/admin`                       | route restricts to Super Admin      | implemented         |
| POST     | `/api/v1/accounts/in-office-associate`        | `users.create`, Admin/Super Admin   | implemented         |
| GET      | `/api/v1/accounts/:id`                         | `users.view`                        | implemented         |
| PATCH    | `/api/v1/accounts/:id/status`                  | `users.suspend`                     | implemented         |
| GET/POST | `/api/v1/associate-registrations`              | registrations/associate permissions | implemented/partial |
| POST     | `/api/v1/associate-registrations/:id/decision` | `registrations.approve`             | implemented/partial |
| POST/GET/PUT | `/api/v1/associate-joining-links`           | `associates.create` / public token  | implemented/partial |
| GET      | `/api/v1/relationships`                        | `associates.view_downline`          | implemented         |
| POST/GET | `/api/v1/customer-bookings`                    | customer create/registration view   | implemented/partial |
| POST     | `/api/v1/customer-bookings/:id/decision`       | `registrations.approve`             | implemented/partial |
| GET      | `/api/v1/audit-logs`                           | `audit.view`                        | implemented/partial |

There are no health, plot-assignment, or contribution-history routes.

## Account endpoints

### Common headers and authentication

For authenticated same-origin calls, send the browser's Supabase auth cookies automatically:

```ts
fetch("/api/v1/me", { credentials: "include" });
```

The route handlers do not read a documented `Authorization: Bearer` header directly; the verified server client reads the Supabase cookie session. Public token routes use the invitation token in the query string or JSON body as documented below.

Every successful endpoint returns HTTP status 200 unless noted otherwise. Every error uses the common error envelope. The route-specific codes below are the exact codes emitted by the current handlers.

### `GET /api/v1/accounts`

Purpose: list account summaries.

Authentication: authenticated account with `users.view`. The current route does not apply a separate ownership filter after authorization and returns up to 100 accounts.

Request: no body and no query parameters.

Success `200`:

```json
{
  "success": true,
  "data": [
    {
      "id": "account-uuid",
      "sg_id": "SG000123",
      "username": "Asha.00123",
      "account_type": "ASSOCIATE",
      "office_role": null,
      "associate_rank": "PA",
      "account_status": "ACTIVE",
      "display_name": "Asha Kumar",
      "mobile": "+919876543210",
      "created_at": "2026-11-30T10:00:00.000Z"
    }
  ],
  "error": null,
  "meta": {}
}
```

Failure: `401 UNAUTHORIZED`, `403 FORBIDDEN`, or `500 ACCOUNT_LOOKUP_FAILED`.

### `POST /api/v1/accounts`

Purpose: create a Customer or Investor account. This is a generic account route, not a dedicated customer/investor profile API.

Authentication: authenticated caller with `users.create`.

Request body:

Authorization: authenticated `ADMIN` or `SUPER_ADMIN`. Associate callers receive `403 FORBIDDEN`.

Authorization note: both `ADMIN` and `SUPER_ADMIN` may create this pending registration; Associate accounts may not.

| Field         | Type   | Required | Rules                              |
| ------------- | ------ | -------: | ---------------------------------- |
| `email`       | string |      yes | Valid email                        |
| `displayName` | string |      yes | 1–120 characters                   |
| `mobile`      | string |       no | If supplied, 7–30 characters       |
| `accountType` | enum   |      yes | `CUSTOMER` or `INVESTOR`           |
| `password`    | string |       no | If supplied, at least 8 characters |

Example:

```json
{
  "email": "customer@example.test",
  "displayName": "Ravi Kumar",
  "mobile": "+919876543210",
  "accountType": "CUSTOMER",
  "password": "FakePass123!"
}
```

With a password, the account is created as `ACTIVE`. Without a password, it is `INVITED`, an invitation is created, and the plaintext invitation token is returned once. Success is `201`:

```json
{
  "account": {
    "id": "account-uuid",
    "sg_id": "SG000124",
    "username": "Ravi.00124",
    "account_type": "CUSTOMER",
    "account_status": "ACTIVE"
  }
}
```

For an invited account, `data` additionally contains `invitationToken`. Side effects include an Auth user, SG ID, account row, optional invitation, and `ACCOUNT_CREATED` audit event. Failures: `400 INVALID_REQUEST`, `400 ACCOUNT_CREATION_FAILED`, `500 IDENTITY_CREATION_FAILED`, plus auth/permission errors.

Known limitation: the current body has no associate creator field, and the route does not add authenticated associate attribution or duplicate handling.

### `POST /api/v1/accounts/admin`

Purpose: create an operational Admin account.

Authentication: authenticated caller with `users.create`; route additionally requires `office_role=SUPER_ADMIN`.

Body:

```json
{
  "email": "admin@example.test",
  "displayName": "Operations Admin",
  "password": "FakePass123!"
}
```

`email` and `displayName` are required; `password` is required and must be at least 8 characters. Success is `201` with the created account (`account_type=OFFICE`, `office_role=ADMIN`, `account_status=ACTIVE`). Side effects: Supabase Auth user, SG ID, account row, and `ADMIN_ACCOUNT_CREATED` audit event. Errors: `400 INVALID_REQUEST`, `400 ACCOUNT_CREATION_FAILED`, `500 IDENTITY_CREATION_FAILED`, or `403 FORBIDDEN` when the caller is not Super Admin.

### `GET /api/v1/accounts/:id`

Purpose: retrieve one account by database UUID.

Authentication: authenticated caller with `users.view`.

Path parameter: `id` is the `public.accounts.id` UUID. No body.

Success `200` returns `id`, `auth_user_id`, `sg_id`, `username`, `account_type`, `office_role`, `associate_rank`, `account_status`, `display_name`, `mobile`, `created_at`, and `updated_at`.

Errors: `401 UNAUTHORIZED`, `403 FORBIDDEN`, `404 NOT_FOUND`, or `500 ACCOUNT_LOOKUP_FAILED`.

### `PATCH /api/v1/accounts/:id/status`

Purpose: update an account status.

Authentication: authenticated caller with `users.suspend`.

Body:

```json
{ "status": "SUSPENDED" }
```

Allowed values: `PENDING_APPROVAL`, `INVITED`, `ACTIVE`, `RESTRICTED`, `REJECTED`, `SUSPENDED`, `DISABLED`. Super Admin rows are excluded from the update. Success `200` returns `{ id, sg_id, account_status }` and writes `ACCOUNT_STATUS_CHANGED`. Errors: `400 INVALID_REQUEST`, `404 NOT_FOUND`, `500 STATUS_UPDATE_FAILED`, plus auth/permission errors.

`GET /api/v1/accounts` returns up to 100 account summaries. `POST /api/v1/accounts` accepts `{ email, displayName, accountType: "CUSTOMER"|"INVESTOR", mobile?, password? }`; password minimum is 8. It creates an active account when a password is supplied, otherwise an invited account and returns a plaintext invitation token once. The generic route does not persist authenticated Associate creator/SG attribution; use the dedicated Customer/Investor routes for that behavior.

`POST /api/v1/accounts/admin` accepts `{ email, displayName, password }`, with password minimum 8, and creates an active `OFFICE`/`ADMIN` account. The route checks `office_role === SUPER_ADMIN`.

### `POST /api/v1/accounts/in-office-associate`

Creates an In-Office Associate as an office account with `account_type=OFFICE`, `office_role=IN_OFFICE_ASSOCIATE`, `associate_rank=null`, and `PENDING_APPROVAL`. The In-Office Associate is a standalone registration option and does not require a field Associate rank. Admin and Super Admin callers with `users.create` may use this endpoint. The registration requires approval, then follows the existing invitation password setup flow.

Request body:

```json
{
  "email": "office.associate@example.test",
  "displayName": "Office Associate",
  "mobile": "+919876543210",
  "officeRole": "IN_OFFICE_ASSOCIATE",
  "applicantDetails": { "dateOfBirth": "1990-01-01", "panNumber": "ABCDE1234F" },
  "joiningMethod": "IN_PERSON",
  "declarationAccepted": true
}
```

`officeRole` must be `IN_OFFICE_ASSOCIATE`; `email` must be valid; `displayName` must contain 1–120 characters; and `mobile` must contain 7–30 characters. `joiningMethod` accepts `IN_PERSON`, `ONLINE`, `CUSTOMER_REFERENCE`, or legacy `PERSONAL_PLOT_BOOKING` (normalized to `IN_PERSON`). `applicantDetails` is an object and `declarationAccepted` must be `true`. Optional `plotBookingDetails` are rejected for `ONLINE`; `CUSTOMER_REFERENCE` requires `customerReferenceDetails`. The route does not accept `proposedRank` or a password. The database migration `202612040011_in_office_associate_registrations.sql` permits `proposed_rank` to be null only when `proposed_office_role` is `IN_OFFICE_ASSOCIATE`.

The server creates an Auth user, generates the permanent SG ID and username, inserts an OFFICE account with `PENDING_APPROVAL`, writes a registration with `proposed_rank=null` and `proposed_office_role=IN_OFFICE_ASSOCIATE`, creates an invitation, records the creator and audit event, then returns `201`:

```json
{
  "success": true,
  "data": {
    "registration": {
      "id": "registration-uuid",
      "status": "PENDING",
      "sponsor_account_id": null,
      "joining_method": "IN_PERSON",
      "proposed_rank": null,
      "proposed_office_role": "IN_OFFICE_ASSOCIATE"
    },
    "sgId": "SG000125",
    "username": "Office.00125",
    "invitationToken": "one-time-token"
  }
}
```

The `accounts` row has `account_type=OFFICE`, `office_role=IN_OFFICE_ASSOCIATE`, `associate_rank=null`, and `account_status=PENDING_APPROVAL`. On approval, the existing decision route changes the account status to `INVITED`; accepting the invitation activates this non-Associate account as `ACTIVE`. Errors are `401`/`403` for authentication or authorization failures, `400 INVALID_REQUEST` for invalid input, `409 EMAIL_ALREADY_EXISTS` for an existing Auth email, `500 IDENTITY_CREATION_FAILED` when SG ID generation fails, `500 REGISTRATION_FAILED` when the registration cannot be created, or `500 INVITATION_CREATE_FAILED` when the invitation cannot be created. If a later creation step fails, the route attempts to clean up the created Auth/profile records.

`GET /api/v1/accounts/:id` returns account details. `PATCH /api/v1/accounts/:id/status` accepts `{ status }` using the status enum and refuses to update a Super Admin row. Account status changes write an audit event.

## Dedicated customer and investor endpoints

`GET /api/v1/customers` requires `customers.view`; Associates see only records whose `created_by_user_id` equals their authenticated user, while non-Associates use the broader account query. `GET /api/v1/investors` behaves the same with `investors.view`.

`POST /api/v1/customers` requires `customers.create`; `POST /api/v1/investors` requires `investors.create`. Both accept `{ email, displayName, mobile, password? }`, require a valid email, display name 1–120 characters, mobile 7–30 characters, and optional password minimum 8. The server derives `created_by_user_id` and `created_by_sg_id` from the authenticated identity, generates the SG ID/username, creates the Auth user and profile, and rejects a matching mobile/display-name duplicate with `409 DUPLICATE_CUSTOMER` or `409 DUPLICATE_INVESTOR`. Success is `201` with the new profile. These routes return `400 INVALID_REQUEST`, `400 ACCOUNT_CREATION_FAILED`, `500 IDENTITY_CREATION_FAILED`, lookup-specific `500` errors, and authorization errors.

## Invitation administration

`POST /api/v1/auth/invitation/resend` accepts `{ "accountId": "account-uuid" }`, requires `users.create`, and only operates on an `INVITED` account. It revokes active unused invitations, creates a new hashed token, and returns `201` with `{ invitationToken, expiresAt }`. Errors include `400 INVALID_REQUEST`, `404 NOT_FOUND`, `409 INVITATION_NOT_READY`, and `500 INVITATION_CREATE_FAILED`.

`POST /api/v1/auth/invitation/revoke` accepts `{ "invitationId": "invitation-uuid" }`, requires `users.create`, and conditionally revokes an unused invitation. Success is `200` with `{ id, account_id }`; an already used/revoked/missing token returns `404 NOT_FOUND`. It writes `INVITATION_REVOKED`.

## Associate registrations

### `GET /api/v1/associate-registrations`

Purpose: registration queue/list.

Authentication: authenticated caller with `registrations.view`.

Query parameter: optional `status`; only `PENDING`, `APPROVED`, and `REJECTED` are applied as filters. Other values are ignored and the unfiltered list is returned. Results are newest first and capped at 100.

Success `200` returns registration objects containing `id`, `applicant_auth_user_id`, `created_by_user_id`, `sponsor_account_id`, nullable `proposed_rank`, nullable `proposed_office_role`, `joining_method`, `status`, `rejection_reason`, `decided_by_user_id`, `decided_at`, and `created_at`.

Errors: `401 UNAUTHORIZED`, `403 FORBIDDEN`, or `500 REGISTRATION_LOOKUP_FAILED`.

### `POST /api/v1/associate-registrations`

`POST /api/v1/associate-registrations` requires an authenticated account with `associates.create`. Admin and Super Admin may create any Associate rank; existing field-Associate rank permissions and In-Office Associate behavior remain governed by `canCreateAssociate`. Body fields are `email`, `displayName`, `mobile`, `proposedRank`, `joiningMethod`, `applicantDetails`, `declarationAccepted: true`, and optional `plotBookingDetails` or `customerReferenceDetails`. No joining payment is required or accepted by this endpoint. `joiningMethod` is `IN_PERSON`, `ONLINE`, or `CUSTOMER_REFERENCE`.

- `IN_PERSON` may include `plotBookingDetails`; it is not required for registration and no upfront payment is required.
- `ONLINE` rejects `plotBookingDetails`.
- `CUSTOMER_REFERENCE` requires `customerReferenceDetails`.

The route creates the Auth user, SG ID, username, account, invitation, and pending registration. For Admin/Super Admin-created registrations, `created_by_user_id` is the authenticated creator, `sponsor_account_id` is null, and no sponsor relationship is created. Other permitted creators retain the existing sponsor and hierarchy behavior. Success is `201` with `registration`, `sgId`, `username`, and one-time `invitationToken`. `GET /api/v1/associate-registrations?status=PENDING|APPROVED|REJECTED` returns up to 100 records.

`POST /api/v1/associate-registrations/:id/decision` accepts `{ decision: "APPROVED" }` or `{ decision: "REJECTED", rejectionReason }`. It updates only `PENDING` rows, so a second decision returns `409`. Approval changes normal registrations to `INVITED`, Customer Reference registrations to `RESTRICTED`, and activates the relationship. Rejection marks the account and relationship rejected. Registration decisions are audited.

Detailed request fields:

| Field                      | Type    |    Required | Rules                                           |
| -------------------------- | ------- | ----------: | ----------------------------------------------- |
| `email`                    | string  |         yes | Valid email                                     |
| `displayName`              | string  |         yes | 1–120 characters                                |
| `mobile`                   | string  |         yes | 7–30 characters                                 |
| `proposedRank`             | enum    |         yes | One of the nine associate ranks                 |
| `joiningMethod`            | enum    |         yes | `IN_PERSON`, `ONLINE`, `CUSTOMER_REFERENCE`     |
| `applicantDetails`         | object  |          no | Defaults to `{}`; arbitrary JSON object         |
| `plotBookingDetails`       | object  |          no | Optional for `IN_PERSON`; rejected for `ONLINE` |
| `customerReferenceDetails` | object  | conditional | Required for `CUSTOMER_REFERENCE`               |
| `declarationAccepted`      | literal |         yes | Must be `true`                                  |

The route derives the sponsor from the authenticated creator only for existing field-Associate and In-Office flows; it does not accept a client sponsor field. Admin and Super Admin registrations have no sponsor. Success is `201` and includes the one-time plaintext `invitationToken`. The invitation is created with a 24-hour expiry. Errors include `400 INVALID_REQUEST`, `400 ACCOUNT_CREATION_FAILED`, `500 IDENTITY_CREATION_FAILED`, `500 REGISTRATION_FAILED`, `500 SPONSORSHIP_FAILED`, and `403 FORBIDDEN` for unauthorized rank/account type.

### `POST /api/v1/associate-registrations/:id/decision`

Purpose: approve or reject a pending registration.

Authentication: authenticated caller with `registrations.approve`. The route relies on the permission mapping for Admin/Super Admin access; it does not separately inspect the caller's office role.

Path parameter: registration UUID.

Body:

```json
{ "decision": "APPROVED" }
```

or:

```json
{
  "decision": "REJECTED",
  "rejectionReason": "Payment details could not be verified"
}
```

`decision` is required and must be `APPROVED` or `REJECTED`. `rejectionReason` is required only for rejection and is 1–500 characters. The update condition includes `status=PENDING`, so concurrent/duplicate decisions cannot overwrite the first committed decision. Success `200` returns the updated registration summary. Side effects include account status update, relationship status update, and `ASSOCIATE_REGISTRATION_APPROVED` or `ASSOCIATE_REGISTRATION_REJECTED` audit event. Errors: `400 INVALID_REQUEST`, `409 ALREADY_DECIDED`, `500 DECISION_FAILED`, `500 ACCOUNT_UPDATE_FAILED`, `500 SPONSORSHIP_UPDATE_FAILED`, plus auth/permission errors.

## Relationships

### Dashboard joining links

`POST /api/v1/associate-joining-links` requires an authenticated Associate with permission to recruit at least one lower rank. It returns a persistent sponsor-bound token, expiry, and a frontend path such as `/join?token=...`. `GET /api/v1/associate-joining-links?token=...` is public and returns the sponsor's display name, SG ID, username, rank, expiry, and allowed lower ranks. `PUT /api/v1/associate-joining-links?token=...` accepts the applicant's `{ email, displayName, mobile, proposedRank, applicantDetails, declarationAccepted }`, derives the sponsor from the link, creates a pending Associate registration/account/invitation, and returns the registration, SG ID, username, and password-setup token. The applicant cannot submit sponsor data.

Pending Associates may set their password through the invitation endpoint and log in, but backend permissions expose only `dashboard.view` until Admin or Super Admin approval. Approval changes a password-completed pending account directly to `ACTIVE`; otherwise it becomes `INVITED` and waits for password setup.

### `GET /api/v1/relationships`

`GET /api/v1/relationships` returns the caller's active immediate parent and all active descendants at every depth. The database enforces one parent per child and rejects relationship cycles. Reparenting is not implemented.

## Customer bookings/contributions

### `POST /api/v1/customer-bookings`

`POST /api/v1/customer-bookings` requires an active or restricted Associate with `customers.create` and accepts `{ customerDetails, bookingDetails, bookingAmount }`. It creates a pending booking and contribution; contribution is `bookingAmount * 0.04` rounded to two decimals.

`GET /api/v1/customer-bookings` returns pending bookings to callers with `registrations.view`. `POST /api/v1/customer-bookings/:id/decision` accepts `{ decision: "APPROVED"|"REJECTED" }`; approval marks payment/booking/contribution verified and activates the Associate only when the verified booking amount meets `MINIMUM_ASSOCIATE_BOOKING_AMOUNT` (default `11000`). A submitted booking or unverified payment does not activate access.

Request body for booking submission:

```json
{
  "customerDetails": {
    "fullName": "Ravi Kumar",
    "mobile": "+919876543210",
    "pan": "FAKEPAN1234"
  },
  "bookingDetails": {
    "projectName": "Demo Project",
    "bookingType": "PLOT",
    "plotNo": "A-01"
  },
  "bookingAmount": 100000
}
```

All three fields are required; `customerDetails` and `bookingDetails` must be objects and `bookingAmount` must be positive. Success is `201` with the created pending booking and contribution. Errors: `400 INVALID_REQUEST`, `500 BOOKING_CREATION_FAILED`, or `500 CONTRIBUTION_CREATION_FAILED`.

### `GET /api/v1/customer-bookings`

Purpose: pending booking queue. Authentication requires `registrations.view`. No body/query parameters. Success `200` returns pending booking rows with customer details, booking details, amount, eligible amount, payment status, booking status, and creation time. Errors: `401`, `403`, or `500 BOOKING_LOOKUP_FAILED`.

### `POST /api/v1/customer-bookings/:id/decision`

Purpose: Admin-authorized verification decision.

Authentication: `registrations.approve`; path parameter is the booking UUID. Body is `{ "decision": "APPROVED" }` or `{ "decision": "REJECTED" }`. Only pending bookings can be decided; duplicate decisions return `409 ALREADY_DECIDED`. Approval sets booking/payment/contribution status to approved/verified, recalculates approved contributions, and changes the Associate to `ACTIVE` at 11000 or above; rejection marks the booking/payment/contribution rejected. Success `200` returns booking and contribution details. Errors: `400 INVALID_REQUEST`, `409 ALREADY_DECIDED`, `500 BOOKING_DECISION_FAILED`, or `500 CONTRIBUTION_UPDATE_FAILED`.

This functionality was added after the original Phase 1 plan, whose Section 15 says payment verification/ledgers are out of scope. It is documented as partial until its business and audit requirements are finalized.

## Audit and security

### `GET /api/v1/audit-logs`

Purpose: retrieve security audit records.

Authentication: authenticated caller with `audit.view`. Optional query parameter `eventType` filters exact event type. Results are newest first and capped at 100. Success `200` returns `id`, `actor_user_id`, `target_user_id`, `event_type`, `metadata`, `correlation_id`, and `created_at`. Errors: `401 UNAUTHORIZED`, `403 FORBIDDEN`, or `500 AUDIT_LOOKUP_FAILED`.

### `GET /api/v1/me`

Purpose: return the authenticated account identity and resolved permissions. No explicit permission constant is required, but a valid Supabase session and `ACTIVE`/`RESTRICTED` account status are required. Success `200` returns account fields plus `permissions`. Missing identity returns `401 UNAUTHORIZED`; other statuses return `403 FORBIDDEN`.

### `GET /api/v1/permissions`

Purpose: return the caller's enabled pages, API permission registry, and resolved permissions. Requires `dashboard.view` and an active/restricted account. Success `200` returns `{ pages, api, permissions }`. Errors are the common `401`/`403` responses from authorization.

`GET /api/v1/audit-logs?eventType=LOGIN_SUCCESS` requires `audit.view` and returns up to 100 newest records. Current audit events include login/logout, recovery request, invitation consumption, account creation, Admin creation, status changes, registration decisions, and booking/contribution decisions.

RLS is enabled in migrations for accounts, audit logs, registrations, invitations, relationships, bookings, and contributions. Route handlers use the Supabase secret admin client and therefore bypass RLS; server authorization remains required. Audit policies do not currently provide an explicit append-only trigger. Customer/Investor ownership and duplicate handling are incomplete.

## Workflows

1. Apply migrations and configure environment values.
2. Run `npm run bootstrap:super-admin`.
3. Super Admin logs in and creates an Admin.
4. An authorized Associate submits a method-specific registration.
5. Admin or Super Admin decides the pending registration; the conditional status update makes the first decision win.
6. All approved Associate registrations consume the invitation and set a password; every Associate then starts in `RESTRICTED` status.
7. Restricted Associates submit customer bookings; Admin approves them; approved 4% contributions accumulate toward 11000.
8. Associates use `/relationships` to read direct active parent/children.

## Known conflicts and gaps

- In-Office Associate recruitment is now enabled explicitly: `OFFICE` + `IN_OFFICE_ASSOCIATE` receives recruitment/customer/investor permissions and can create all field ranks. This is a business-policy decision that should still be confirmed before production.
- Both `IN_PERSON` and legacy `PERSONAL_PLOT_BOOKING` are accepted at the API boundary; legacy input is normalized to `IN_PERSON`. `ONLINE` and `CUSTOMER_REFERENCE` remain separate.
- Dedicated Customer/Investor routes, server attribution, basic duplicate checks, and Associate-scoped reads are now implemented. The generic `/accounts` route remains a legacy path without the same attribution behavior.
- Booking/contribution audit events, invitation resend/revoke, configurable invitation expiry, configurable minimum booking amount, recursive downline reads, and relationship cycle protection are implemented. Supabase integration/RLS tests, Playwright tests, CI, and explicit database append-only triggers remain absent.
- No separate `referral_id` column exists; sponsor data uses account UUIDs.
## Phase 2A financial foundation endpoints

### `GET /api/v1/financial/configurations`

Requires `financial_config.view`. Returns versioned financial configurations. Admin visibility is read-only; database writes remain restricted to trusted server operations.

### `POST /api/v1/financial/configurations`

Requires `financial_config.manage` and a Super Admin account. Body: `{ "version": "v1", "effectiveFrom": "2026-12-05T00:00:00.000Z", "effectiveTo": "2027-01-01T00:00:00.000Z", "configuration": {} }`. Configuration is stored as a draft and never overwrites an existing version. Duplicate versions return `409 FINANCIAL_CONFIG_VERSION_EXISTS`.

### `GET /api/v1/financial/transactions`

Requires `financial_transactions.view`. Returns up to 100 newest foundation transaction references. This endpoint does not calculate commissions, verify payments, approve payouts, or process refunds.

### `POST /api/v1/financial/transactions`

Requires `financial_transactions.create` and a Super Admin account. Requires an `Idempotency-Key` header of 16–128 safe characters. Body uses `transactionType`, integer-string `amountPaise`, `sourceReference`, and optional related UUID fields. Duplicate source references return `409 FINANCIAL_TRANSACTION_EXISTS`; reuse of a key with different data returns `409 IDEMPOTENCY_KEY_REUSED`.
