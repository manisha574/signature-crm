# SIGNATURE DEVELOPERS â€” REAL ESTATE CRM

## Phase 1: Authentication, Role-Based Access & Associate ID Creation

**Project:** Signature â€” Real Estate CRM  
**Business:** Signature Developers / Eco Vista, Dhanbad, Jharkhand  
**Document:** Phase 1 Developer Implementation README  
**Version:** 1.0  
**Date:** 29 November 2026  
**Status:** Development specification

---

## 1. Phase 1 objective

Phase 1 establishes the CRM's secure identity, authentication, role and permission foundation. It must allow authorised users to create accounts only within their permitted hierarchy, while preventing users from creating equal or higher-level accounts.

Phase 1 includes:

1. Secure login, logout, session handling and password setup.
2. Role-based authentication and server-side authorisation.
3. Office roles: **Super Admin**, **Admin**, and the new **In-Office Associate** role.
4. Associate hierarchy and rank-based creation of junior associate IDs.
5. Customer and Investor creation by an authenticated Associate, with correct creator attribution.
6. Associate registration approval by either Admin or Super Admin independently.
7. Secure, single-use and expiring invitation/magic links.
8. Audit records for account creation, approvals, rejections and invitation use.
9. Automated tests for the acceptance criteria in Section 12.

This phase is not the complete CRM. Do not implement plot inventory, bookings, payment collection, EMI, commission, payout or promotion calculations as part of Phase 1 unless required to support the account and identity workflows described here.

## 2. Account types and role model

The system must distinguish between an account type, an office role and an associate rank. Do not store all of these concepts in one ambiguous `role` field.

### 2.1 Office roles

There are three office account roles:

| Role                | Purpose                                                                                                                                  |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Super Admin         | Highest-level system authority. Global administration and user/role oversight.                                                           |
| Admin               | Office operations and registration approval. Admin approval alone is sufficient where the workflow allows Admin approval.                |
| In-Office Associate | A new office-based associate account type. It is separate from Super Admin and Admin, and separate from the field associate rank ladder. |

### 2.2 Field associate hierarchy

The existing field associate hierarchy remains unchanged:

```text
PA â†’ SPA â†’ TM â†’ AGM â†’ BM â†’ RBM â†’ ZBM â†’ EBP â†’ CBP
```

- PA = Property Associate
- SPA = Senior Property Associate
- TM = Team Manager
- AGM = Assistant General Manager
- BM = Branch Manager
- RBM = Regional Branch Manager
- ZBM = Zonal Branch Manager
- EBP / EP = Executive Business Partner / Executive Partner
- CBP / CP = Chief Business Partner / Chief Partner

Use the exact rank labels configured by the business. Do not silently rename or merge ranks.

### 2.3 Other account types

- **Customer:** A customer account/profile. Not part of the associate hierarchy.
- **Investor:** An investor account/profile. Not part of the associate hierarchy.

### 2.4 Data model distinction

At minimum, model these separately:

- `account_type`: `OFFICE`, `ASSOCIATE`, `CUSTOMER`, `INVESTOR`
- `office_role`: `SUPER_ADMIN`, `ADMIN`, `IN_OFFICE_ASSOCIATE` (nullable for non-office accounts)
- `associate_rank`: `PA`, `SPA`, `TM`, `AGM`, `BM`, `RBM`, `ZBM`, `EBP`, `CBP` (nullable for non-associate accounts)
- `account_status`: `PENDING_APPROVAL`, `INVITED`, `ACTIVE`, `RESTRICTED`, `REJECTED`, `SUSPENDED`, `DISABLED`

A user must not have contradictory combinations, such as `account_type=CUSTOMER` with `associate_rank=TM`.

---

## 3. Role-based authentication and authorisation

### 3.1 Authentication

Implement:

- Login using the approved identifier (mobile/email/SG ID, as configured).
- Secure password hashing using a modern password-hashing algorithm. Never store plaintext passwords.
- Logout and server-side session/token invalidation.
- Session expiry and refresh handling.
- Password setup through a valid invitation link.
- Password reset through a verified, time-limited process.
- Login failure throttling/rate limiting and safe error messages.
- Account status checks on every authenticated request.
- Revocation of sessions when an account is suspended, disabled or otherwise blocked.

### 3.2 Authorisation

Authentication answers â€œWho is signed in?â€ Authorisation answers â€œWhat is this user allowed to do?â€

Every protected backend endpoint and database operation must verify:

1. The authenticated user.
2. The user's account type and office role or associate rank.
3. The requested action.
4. The target account's rank and hierarchy relationship.
5. The target record's ownership/attribution and access scope.
6. The account's current status.

**Frontend-only restrictions are not sufficient.** Hiding a button or menu item does not secure an operation. The backend/database policy must reject unauthorised requests even if a user manually calls an API.

### 3.3 Default-deny rule

If a permission is not explicitly granted, deny the action. Do not infer permission from a menu being visible or from a user knowing another user's ID.

---

## 4. Associate ID creation and hierarchy rules

### 4.1 Core rule

A higher-authority associate may create IDs only for ranks below their own rank and only for the specific junior ranks allowed by the approved creation matrix.

A user must never be able to create:

- An equal-rank associate.
- A higher-rank associate.
- A rank outside their permitted creation list.
- An associate under a different sponsor by manipulating request data.
- An account by bypassing the UI and calling the API directly.

The sponsor/creator relationship must be assigned and validated by the server. Do not trust a sponsor ID submitted by the browser.

### 4.2 Associate creation matrix

Use this initial matrix from the current business workflow:

| Logged-in creator | Ranks they may create   |
| ----------------- | ----------------------- |
| PA                | None                    |
| SPA               | PA                      |
| TM                | SPA, PA                 |
| AGM               | TM, SPA, PA             |
| BM                | AGM and all lower ranks |
| RBM               | BM and all lower ranks  |
| ZBM               | RBM and all lower ranks |
| EBP / EP          | ZBM and all lower ranks |
| CBP / CP          | EBP and all lower ranks |

â€œAll lower ranksâ€ means all ranks beneath the creator in the defined hierarchy, not equal or higher ranks.

### 4.3 Office authorities

- Super Admin can create and administer office accounts and associate accounts, subject to the company's configured policy.
- Admin can create permitted operational accounts and associate accounts, subject to the same server-side hierarchy and policy checks.
- Both Admin and Super Admin can independently approve or reject an associate registration.
- Neither approval authority needs approval from the other.
- An approval action must be recorded only once. See Section 8.

### 4.4 In-Office Associate â€” new role

Create **In-Office Associate** as a separate office role. It must not be confused with a field rank such as PA or SPA.

Initial implementation boundary:

- It can sign in as an office-based associate user.
- It can access only the associate/customer/investor functions explicitly granted to this role.
- It must not receive Super Admin or Admin permissions.
- It must not automatically be inserted into the field associate rank ladder.
- It must not automatically receive permission to create field associate IDs.

**Client confirmation required before enabling recruitment:** Should an In-Office Associate be allowed to create field associate IDs? If yes, specify the exact rank(s) they may create and whether the created associate's sponsor is the In-Office Associate or another field associate. Until confirmed, deny field-associate ID creation for this role.

The developer must implement the role so its permissions can be configured without changing the field rank hierarchy.

---

## 5. Permanent IDs, sponsor and attribution

### 5.1 Permanent SG ID

Generate a unique permanent SG ID for each account type that requires an SG ID, using a database-safe sequence or equivalent collision-proof mechanism.

Example format:

```text
SG000123
```

Requirements:

- Unique across the system.
- Generated on the server/database, not by the browser.
- Never reused after rejection, deletion or deactivation.
- Never changes when an associate is promoted.
- Never changes when a user updates their name, email or mobile number.
- Must not be generated from a user-editable field.

### 5.2 Associate referral and sponsor

For field associates:

- `sg_id` is the permanent identity.
- `referral_id` is the same value as the associate's permanent SG ID.
- `sponsor_sg_id` identifies the associate who created/referred the new associate.
- Creator and sponsor attribution must be immutable in normal user flows.
- Preserve the original creator/sponsor relationship in the audit history.

Do not allow a user to replace their sponsor by editing a form or API payload.

### 5.3 Customer and Investor attribution

When an associate creates a Customer or Investor:

- Save the authenticated associate's SG ID as the creator/associate attribution.
- Save the creator user ID as an immutable reference.
- Do not accept attribution solely from a client-supplied form field.
- Do not silently overwrite existing attribution when a duplicate customer/investor is found.
- If the record already exists, use a controlled duplicate/link/reassignment workflow and preserve the original attribution history.

---

## 6. Associate registration and creation workflow

### 6.1 Creation flow

```text
Associate signs in
       â†“
Opens "Add Associate"
       â†“
Server loads ranks this creator is allowed to create
       â†“
Creator selects an allowed junior rank
       â†“
Enters applicant details and joining route
       â†“
Server validates rank, mobile, required fields and sponsor
       â†“
Server creates pending associate registration
       â†“
Permanent SG ID + secure invitation token generated
       â†“
Registration appears in Admin and Super Admin approval queues
       â†“
Admin OR Super Admin makes the first valid decision
       â†“
Applicant uses invitation link and sets password
       â†“
Account access is determined by approved joining route/status
```

### 6.2 Required form fields

At minimum:

- Applicant full name
- Mobile number
- Email (if required by the configured login policy)
- Requested associate rank
- Joining method
- Sponsor SG ID (read-only, server-derived where possible)
- Required joining details for the selected joining method

The existing joining routes remain:

**A. Personal Plot Booking**

- Project
- Plot
- Amount
- UTR/transaction reference
- Proof upload, where required

**B. Customer Reference**

- No personal payment UTR is required.
- The account follows the restricted/limited access rule until the configured customer-reference condition is met.

Phase 1 should capture and persist the joining route and its required registration data. Full plot/payment business processing belongs to the relevant later phase.

### 6.3 Pending registration

- Newly created associate registrations must enter `PENDING_APPROVAL`.
- The new associate must not receive normal active access before approval and completion of the invitation/password setup.
- Notify or display the pending request to both Admin and Super Admin.
- Store the creator, sponsor, requested rank, joining method, creation time and current status.

---

## 7. Customer and Investor creation by Associates

### 7.1 Customer creation

An authenticated Associate can add a Customer.

On successful creation:

- Create the customer record.
- Store the authenticated associate's SG ID and user ID as attribution.
- Validate required fields.
- Check for duplicate mobile/email according to configured uniqueness policy.
- Return the new Customer ID/SG ID and creation status.
- Do not allow the associate to assign the customer to another associate by changing request parameters.

### 7.2 Investor creation

An authenticated Associate can add an Investor.

On successful creation:

- Create the investor record.
- Store the authenticated associate's SG ID and user ID as attribution.
- Validate required fields.
- Check for duplicates.
- Return the new Investor ID/SG ID and creation status.
- Do not allow the associate to spoof another associate's attribution.

### 7.3 Access boundaries

An associate may access only records permitted by the business policy and their attribution/team scope. A customer or investor must not be able to access another customer's or investor's private information.

Exact field-level visibility and whether an associate can view another associate's customers/investors must be enforced according to the approved permission matrix. Do not assume unrestricted system-wide visibility.

---

## 8. Registration approval â€” Admin OR Super Admin

### 8.1 Approval rule

An associate registration can be approved by **Admin OR Super Admin**. Either role acting independently is sufficient.

- Admin approval must complete the approval without waiting for Super Admin.
- Super Admin approval must complete the approval without waiting for Admin.
- Do not implement dual approval.
- Do not require both roles to click Approve.
- Both roles may see the same pending registration.
- The first valid decision wins.

### 8.2 Concurrency and atomicity

If Admin and Super Admin act on the same request at nearly the same time:

- Only one decision may be committed.
- Use a database transaction, conditional update, row lock or equivalent atomic mechanism.
- The update must succeed only if the registration is still pending.
- The second request must receive the already-decided status and must not overwrite the first decision.
- Never create duplicate approval events or duplicate account activation side effects.

Example logical condition:

```sql
UPDATE associate_registrations
SET status = 'APPROVED',
    decided_by = :authenticated_user_id,
    decided_at = CURRENT_TIMESTAMP
WHERE id = :registration_id
  AND status = 'PENDING_APPROVAL';
```

The application must check the affected row count. A zero-row update means the request was already decided or is not eligible for this action.

### 8.3 Rejection

- Admin or Super Admin can reject a pending registration.
- Rejection requires a reason.
- A rejected request cannot later be approved by another authority through the same request.
- Any reconsideration must use an explicit reopen/resubmission workflow with an audit trail.

### 8.4 Audit fields

Record:

- Registration ID
- Decision (`APPROVED` / `REJECTED`)
- Decision reason, if rejected
- Deciding user ID
- Deciding office role
- Decision timestamp
- Previous status
- New status
- Request/correlation ID where available

---

## 9. Magic link / invitation and password setup

### 9.1 Token requirements

Invitation tokens must be:

- Cryptographically random and sufficiently strong.
- Stored as a secure hash where practical; do not store reusable plaintext tokens.
- Bound to one specific pending user/registration.
- Single-use.
- Time-limited.
- Revocable.
- Invalid after successful use.
- Invalid if the associated registration is rejected, suspended or otherwise ineligible.

### 9.2 Invitation flow

```text
Registration approved
       â†“
Applicant receives invitation URL
       â†“
Server validates token hash, expiry, status and user binding
       â†“
Valid â†’ password setup page
       â†“
Applicant sets password
       â†“
Server securely hashes password
       â†“
Token is atomically marked USED
       â†“
Account activation/access state is evaluated
       â†“
Applicant can sign in
```

The system must reject an expired, reused, revoked, malformed or wrong-user token.

### 9.3 Race protection

Two requests attempting to use the same token concurrently must not both succeed. Token validation and consumption must be atomic.

### 9.4 Expiry and resend

The exact invitation expiry duration and resend limits require client confirmation. Make these configurable. Do not hard-code an unapproved expiry value.

---

## 10. Minimum screens for Phase 1

1. Login
2. Forgot/reset password
3. Role-aware landing dashboard
4. User profile / account details
5. Add Associate
6. Pending associate registrations
7. Associate registration detail
8. Approve / Reject confirmation
9. Invitation / set-password page
10. Add Customer
11. Add Investor
12. User/associate directory (only for roles authorised to view it)
13. Access-denied / expired-link / invalid-link states

The UI may hide unavailable actions, but backend enforcement remains mandatory.

---

## 11. Suggested data entities

The final schema must align with the existing project database. These are logical entities, not a mandate to duplicate tables if equivalent structures already exist.

| Entity                            | Purpose / key fields                                                                       |
| --------------------------------- | ------------------------------------------------------------------------------------------ |
| `users`                           | `id`, login identifier, password hash, account type, status, timestamps                    |
| `office_roles` or role assignment | User ID, office role, active flag                                                          |
| `associate_profiles`              | User ID, SG ID, rank, referral ID, sponsor SG ID, creator ID                               |
| `customer_profiles`               | User/profile ID, SG ID if applicable, contact details, created-by user and associate SG ID |
| `investor_profiles`               | User/profile ID, SG ID if applicable, contact details, created-by user and associate SG ID |
| `associate_registrations`         | Applicant, requested rank, sponsor, creator, joining method, status, decision metadata     |
| `invitation_tokens`               | User/registration, token hash, expiry, used/revoked timestamps                             |
| `role_permissions`                | Role/rank, resource, action, allowed flag                                                  |
| `audit_logs`                      | Actor, action, target, before/after state, timestamp, metadata                             |

Use foreign keys, unique constraints and indexes. Enforce unique SG IDs and any approved unique login identifiers at database level.

---

## 12. Phase 1 acceptance tests

These acceptance tests are mandatory. They must pass through both the UI and direct API/backend requests wherever applicable.

| Test ID | Scenario                          | Expected result                              |
| ------- | --------------------------------- | -------------------------------------------- |
| AT-01   | SPA creates PA                    | Allowed; pending approval created.           |
| AT-02   | PA creates SPA                    | Blocked server-side.                         |
| AT-03   | SPA creates TM                    | Blocked server-side.                         |
| AT-04   | TM creates SPA/PA                 | Allowed.                                     |
| AT-05   | Associate adds customer           | Customer created with associate attribution. |
| AT-06   | Associate adds investor           | Investor created with associate attribution. |
| AT-09   | Admin approves registration       | Approved without Super Admin approval.       |
| AT-10   | Super Admin approves registration | Approved without Admin approval.             |
| AT-11   | Concurrent dual approval          | Only first valid decision recorded.          |
| AT-12   | Expired/reused magic link         | Rejected.                                    |

### Additional essential security tests

The listed AT cases above must be preserved exactly. The following additional tests are recommended to make the phase safe to release:

| Test ID | Scenario                                                                            | Expected result                                                      |
| ------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| SEC-01  | User manually calls API to create a rank above their authority                      | Rejected by backend.                                                 |
| SEC-02  | User changes sponsor SG ID in request payload                                       | Server ignores/rejects tampering; authenticated sponsor is retained. |
| SEC-03  | Associate attempts to approve own registration                                      | Rejected.                                                            |
| SEC-04  | Customer attempts to read another customer's record                                 | Rejected.                                                            |
| SEC-05  | Investor attempts to read another investor's record                                 | Rejected.                                                            |
| SEC-06  | Suspended user uses an existing session                                             | Access rejected; session invalidated.                                |
| SEC-07  | Two users redeem the same invitation token simultaneously                           | At most one succeeds.                                                |
| SEC-08  | Duplicate SG ID generation is attempted concurrently                                | Database guarantees uniqueness; no duplicate IDs.                    |
| SEC-09  | In-Office Associate attempts Admin/Super Admin action                               | Rejected.                                                            |
| SEC-10  | In-Office Associate attempts field associate creation before permission is approved | Rejected.                                                            |

**Note:** The user-specified test numbering skips AT-07 and AT-08. Preserve the supplied IDs; do not renumber them without approval.

---

## 13. API behaviour (logical contract)

Use the project's existing API conventions. The following are logical operations, not fixed URL requirements:

- `POST /auth/login`
- `POST /auth/logout`
- `POST /auth/password/forgot`
- `POST /auth/password/reset`
- `GET /auth/me`
- `GET /associates/creatable-ranks`
- `POST /associates`
- `GET /associate-registrations`
- `GET /associate-registrations/{id}`
- `POST /associate-registrations/{id}/approve`
- `POST /associate-registrations/{id}/reject`
- `POST /invitations/validate`
- `POST /invitations/consume`
- `POST /customers`
- `POST /investors`

Every endpoint must validate authentication, authorisation, input, record status and attribution. Return safe, consistent error responses. Never expose password hashes, invitation token hashes or internal secrets.

---

## 14. Audit and security requirements

At minimum, audit:

- Successful and failed login attempts (without recording passwords).
- Account creation.
- Associate rank requested and creator/sponsor.
- Customer and Investor creation and attribution.
- Registration approval/rejection.
- Invitation creation, resend, revocation and consumption.
- Role/permission changes.
- Account suspension/reactivation.
- Rejected unauthorised actions where security monitoring requires it.

Audit logs must be append-only for normal application users. Do not allow an Associate, Admin or In-Office Associate to edit or delete audit history.

---

## 15. Out of scope for Phase 1

Unless separately agreed, Phase 1 does not deliver:

- Project and plot master management.
- Plot reservation and booking confirmation.
- Payment collection, verification, receipts and ledger.
- EMI schedules, missed-EMI recovery and cancellation/refund.
- Commission calculations and payout processing.
- Rank promotion calculations and promotion approval.
- Investor returns or investment payout calculations.
- Full reporting and analytics.
- Payment gateway integration.
- Bulk migration of legacy users.

Phase 1 may store the joining-method data needed for registration, but it must not represent a plot payment as verified merely because a UTR or proof file was entered.

---

## 16. Client decisions required before final sign-off

The following points are not fully specified and must be confirmed rather than guessed:

1. **In-Office Associate permissions:** Can this role create field associate IDs? If yes, which ranks and under whose sponsor attribution?
2. **In-Office Associate customer/investor access:** Can it add Customers and Investors? Can it view only its own records or office-wide records?
3. **Office role creation:** Can Admin create another Admin, or only Super Admin? Can either office role create In-Office Associate accounts?
4. **Login identifier:** Mobile, email, SG ID, or a combination?
5. **Customer/Investor SG ID:** Confirm whether these profiles receive permanent SG IDs at creation or only when login is issued.
6. **Invitation expiry:** Confirm the expiry duration and resend/rate limits.
7. **Customer duplicate handling:** Confirm whether mobile number must be globally unique and the authorised duplicate-link process.
8. **Investor duplicate handling:** Confirm the unique fields and duplicate-link process.
9. **Associate approval vs access:** Confirm whether invitation/password setup can occur only after approval (this README assumes yes).
10. **Customer Reference activation gate:** Confirm the exact condition that changes an approved associate from limited to full permitted access. Existing workflow notes say the associate can add at least one customer, but whether a saved enquiry alone qualifies needs confirmation.
11. **Personal Plot Booking activation gate:** Confirm the qualifying payment amount/milestone and who verifies it. UTR entry alone is not verification.
12. **In-Office Associate attribution:** Confirm whether records created by this role are attributed to the In-Office Associate ID, an assigned field associate, or both.

---

## 17. Definition of Done

Phase 1 is complete only when:

- All three office roles exist and have separate permissions.
- All field associate ranks are configured in the correct order.
- The associate creation matrix is enforced by the backend.
- Super Admin and Admin can independently approve/reject registrations.
- Concurrent approval cannot create conflicting decisions.
- Customer and Investor records retain authenticated associate attribution.
- Invitation tokens are secure, single-use, expiring and race-safe.
- Passwords are securely hashed.
- Account status is checked on every protected operation.
- Audit records are generated for all critical actions.
- All supplied acceptance tests AT-01 to AT-06 and AT-09 to AT-12 pass.
- Additional security tests pass.
- Developer supplies test evidence, API notes, schema/migration notes and deployment instructions.
- No critical/high-severity authorisation bypass remains open.

---

## 18. Developer handover instructions

1. Inspect the existing repository, authentication provider, database schema and current UI before implementing. Do not create a second authentication system if one already exists and can be secured.
2. Reuse existing tables and services where suitable; document every migration.
3. Implement backend permissions before relying on frontend role-based rendering.
4. Keep role/rank permissions data-driven and auditable.
5. Add automated unit, integration and API security tests for every acceptance criterion.
6. Provide a test account for each role and rank in a non-production environment.
7. Provide screenshots or a short recording of each acceptance test.
8. Do not use production personal data in development/testing.
9. Do not hard-code credentials, secrets, SG IDs, invitation tokens or permission decisions.
10. Raise the client decisions in Section 16 before making assumptions that affect hierarchy, attribution or account access.

**Phase 1 release gate:** No production release until the client confirms the open decisions that affect In-Office Associate permissions, account activation and identity attribution.
