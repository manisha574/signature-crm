# Signature Developers CRM --- Phase 2 Plan

## Commission, Accounts, Payouts and Financial Management

**Version:** 2.0\
**Date:** 5 December 2026\
**Project:** Signature Developers Real Estate CRM\
**Status:** Development scope; open business decisions are explicitly
identified.

---

# 1. Objective

Phase 2 builds the financial management capabilities of Signature
Developers CRM on top of the identity, authentication, account,
customer, investor, booking and associate-hierarchy foundation
established in Phase 1.

Scope: 1. Direct and leadership commission calculation. 2. Commission
statements and management. 3. Individual sales incentives. 4. Customer
booking and payment records. 5. Financial ledger and account balances. 6. Payout verification, approval, batching and payment recording. 7.
Cancellation, refunds and adjustments. 8. Investor sponsor commission. 9. Financial dashboards, reports and reconciliation. 10. Financial
permissions, auditability and security.

Financial correctness, traceability, access control and preservation of
historical records take priority over screen count.

Build one central financial calculation and transaction layer.
Dashboards, statements, exports and payout screens must read from the
same authoritative records. Do not duplicate financial formulas across
pages or APIs.

## 1.1 Relationship to Phase 1

Phase 1 established or implemented authentication, account types and
roles, permanent SG IDs, associate registration and approval,
invitations, Customer/Investor creation, sponsor relationships, downline
lookup, onboarding booking/contribution functionality, server-side
authorization, migrations and audit events.

Phase 2 must reuse these foundations. Do not recreate identity, login,
customer, investor or hierarchy systems.

The Phase 1 final sign-off report still identifies real Supabase
integration/RLS verification, end-to-end testing, CI and some
business-policy confirmations as outstanding. Phase 2 can be developed
in parallel, but financial features are not production-ready until
database, authorization and end-to-end behavior has been verified.

## 1.2 Engineering principles

- Inspect the repository, migrations, APIs and Phase 1 implementation
  before changing anything.
- Preserve working Phase 1 functionality.
- Extend the existing modular monolith; do not introduce
  microservices.
- Use Supabase PostgreSQL and SQL migrations as the database source of
  truth.
- Follow the existing Next.js App Router and TypeScript architecture.
- Keep financial calculations in reusable server-side domain/service
  functions.
- Use database transactions and constraints for atomic operations.
- Use integer paise or PostgreSQL `NUMERIC` with defined precision and
  scale. Never use JavaScript floating-point arithmetic for
  authoritative money calculations.
- Make financial writes idempotent.
- Never silently overwrite or delete financial history. Use
  adjustment, reversal and correction entries.
- Enforce permissions in APIs and database policies where applicable,
  not only in the UI.
- Do not invent missing company policy. Record unresolved rules and
  request approval.
- Implement in small, testable parts.
- Keep frontend work out of backend-only tasks unless explicitly
  requested.

---

# 2. Phase 2 Work Breakdown

---

Part Name Main outcome

---

2A Financial foundation Approved rules, schema
and rules and transaction
architecture

2B Commission calculation Correct direct and
engine leadership commission
snapshots

2C Commission statements Associate statements,
and incentives target tracking and
incentives

2D Customer accounts and Booking-linked
payment ledger collections,
instalments and
balances

2E Payout management Verified, approved,
batched and paid
commissions

2F Cancellation, refunds Reversals, refunds and
and investor commission investor sponsor
commission

2G Financial dashboards, Reports, exports,
reconciliation and UAT end-to-end testing and
sign-off

---

A later part must not bypass dependencies from an earlier part. Payout
processing consumes approved commission records; it must not
independently recalculate commission.

---

# 3. Approved Commission Structure

The following are the initial company rates supplied for Phase 2.

---

Associate rank Direct sales commission Leadership commission
when acting as an upline

---

PA 4.00% Not specified

SPA 6.00% 2.00%

TM 7.00% 1.00%

AGM 8.00% 1.00%

BM 8.50% 0.50%

RBM 8.75% 0.25%

ZBM 9.00% 0.25%

EBP To be confirmed 0.25%

CBP To be confirmed 0.25%

---

Distinction: - The **direct rate** belongs to the associate who directly
sells the plot. - The **leadership rate** belongs to an eligible upline
in the direct seller's sponsor hierarchy. - Do not apply a direct rate
to an upline merely because they appear in the hierarchy. - Do not treat
direct and leadership rates as interchangeable.

## 3.1 Rate configuration and history

- Load the supplied rates as the initial configuration.
- Only an authorised Super Admin may change rates.
- Every rate change records old value, new value, effective date/time,
  actor, timestamp and reason.
- A rate change must not silently recalculate existing commission.
- Every generated commission preserves the exact rate, rank,
  configuration version and calculation inputs used.
- Historical calculations remain reproducible after future rate
  changes.
- A rate version already referenced by a financial calculation must
  not be deleted; retire or supersede it.

EBP and CBP direct rates are unresolved. Do not guess or substitute
another rank's rate. Support these ranks in the engine, but block or
explicitly mark direct commission generation as awaiting an approved
rate until confirmed.

---

# 4. Approved Direct and Leadership Commission Rules

## 4.1 Direct commission

When an associate directly sells a plot: 1. Identify the direct selling
associate from trusted server-side booking attribution. 2. Determine the
applicable rank and approved direct rate at the commission calculation
event. 3. Determine the final agreed plot/booking price. 4. Calculate
direct commission using that final agreed price. 5. Link the commission
to booking, customer, project, plot and direct selling associate. 6.
Save a calculation snapshot and audit event.

**Formula:**

`Direct Commission = Final Agreed Plot Price × Direct Commission Rate`

### Commission base --- confirmed

The commission base is the **final agreed selling price of the plot**,
after taxes and other charges have been included in that final price.

Example: - Final agreed price: ₹10,00,000. - PA direct rate: 4%. - PA
direct commission: ₹40,000.

₹10,00,000 is the final all-inclusive agreed price. Do not add GST, PLC,
EDC, registration or other charges again if already included in that
final price.

The booking must retain a clear final agreed price field. A later change
to the definition must be approved and versioned; historical commission
bases must not be silently changed.

## 4.2 Leadership commission --- all eligible uplines

The confirmed company rule is:

**A plot sold by an associate can generate leadership commission for
every eligible upline in that associate's sponsor hierarchy chain, up to
the relevant top-level associate in that chain.**

Example hierarchy:

```text
AGM
 └── TM
      └── SPA
           └── PA  (direct seller)
```

When the PA sells a plot:

Beneficiary Relationship Applied rate Commission base

---

PA Direct seller 4.00% direct Final agreed plot price
SPA Upline 2.00% leadership Final agreed plot price
TM Upline 1.00% leadership Final agreed plot price
AGM Upline 1.00% leadership Final agreed plot price

For a final agreed price of ₹10,00,000:

Beneficiary Calculation Amount

---

PA ₹10,00,000 × 4.00% ₹40,000
SPA ₹10,00,000 × 2.00% ₹20,000
TM ₹10,00,000 × 1.00% ₹10,000
AGM ₹10,00,000 × 1.00% ₹10,000
**Total commission generated** **8.00%** **₹80,000**

This demonstrates the agreed all-upline approach for this hierarchy. It
does not settle the separate eligibility edge cases below.

### Leadership calculation requirements

- Start with the direct seller's permanent sponsor relationship.
- Traverse the complete eligible upline chain.
- Create a separate commission entitlement for each eligible upline.
- Use each beneficiary's leadership rate and rank at the applicable
  calculation event.
- Preserve the exact hierarchy chain used in the calculation.
- Preserve each beneficiary's user ID, SG ID, rank, relationship
  reference, rate, base and amount.
- Do not use a live hierarchy query to rewrite historical
  calculations.
- Do not generate duplicate leadership entries if a calculation
  request is retried.
- The direct seller receives direct commission; eligible uplines
  receive leadership commission.
- Do not pay an upline a direct commission for a downline sale.

### Leadership edge cases still requiring policy approval

1.  If an upline is inactive, suspended or disabled, is their commission
    skipped, held, forfeited or passed upward?
2.  If a rank is missing, does the next existing upline receive only
    their own leadership rate or another amount?
3.  If the chain contains an In-Office Associate or an account without
    an associate rank, does traversal stop or continue?
4.  What is the highest rank eligible for leadership commission?
5.  What happens if a hierarchy relationship is corrected after booking
    but before commission generation?
6.  Which event freezes the hierarchy and rank snapshot?

Do not invent skipped-rank, inactive-upline or relationship-correction
behavior. Block the affected production calculation for authorised
review or follow a policy after it is approved. Do not silently omit a
beneficiary.

## 4.3 Rank and hierarchy snapshots

For every calculation, preserve: - Booking ID and booking
version/reference. - Customer, project and plot IDs. - Direct seller
user ID and SG ID. - Direct seller rank at calculation time. - Final
agreed plot price used as base. - Ordered hierarchy chain. - Each
upline's user ID, SG ID, rank and relationship reference. - Each
beneficiary's commission type. - Each beneficiary's applied rate or
fixed amount. - Formula/configuration version. - Calculated amount. -
Calculation timestamp and triggering actor.

A later promotion, sponsor change or rate update must not alter an
existing snapshot. Corrections use a new adjustment or reversal linked
to the original calculation.

## 4.4 Instalments do not change the commission base

Commission is calculated on the **full final agreed plot price**,
regardless of whether the customer pays once or through instalments.

Example: - Final agreed price: ₹10,00,000. - PA rate: 4%. - Calculated
direct commission: ₹40,000. - Customer initially pays ₹2,00,000 and owes
₹8,00,000.

The commission base remains ₹10,00,000 and the calculated commission
remains ₹40,000. Do not calculate only on the amount collected or
proportionately per instalment.

This defines the calculation amount, not the exact point at which
commission becomes payable. Keep calculation generation separate from
verification, approval and payout eligibility. The commission
calculation event and payout eligibility event still require business
confirmation.

---

# 5. Part 2A --- Financial Foundation and Rules

**Objective:** Establish the financial data model, transaction
architecture, policies and permissions before implementing commission
and payout workflows.

## Scope

1.  Inspect existing Phase 1 schema and APIs.
2.  Identify existing booking, customer, investor, contribution, payment
    and audit tables.
3.  Reuse existing tables where their meaning and constraints are
    appropriate.
4.  Identify gaps and prepare additive SQL migrations.
5.  Define canonical financial transaction references.
6.  Define money precision and rounding rules.
7.  Define financial status transitions.
8.  Define idempotency strategy for financial writes.
9.  Define audit and reversal behavior.
10. Document outstanding business decisions.

## Suggested domain responsibilities

Final table names must follow repository conventions. These are
conceptual responsibilities, not a mandate to create one table for every
bullet:

- Financial configuration and rate versions.
- Booking financial details and final agreed price.
- Customer payment records.
- Commission calculation headers/batches.
- Individual commission entitlements.
- Commission calculation snapshots and beneficiary breakdowns.
- Associate sales targets and target periods.
- Commission statements.
- Payout batches and payout transactions.
- Financial ledger entries.
- Refund and cancellation records.
- Financial adjustments and reversals.
- Investor investment records and sponsor commission.
- Financial audit events.

## Financial record rules

- Every financial record has a stable unique identifier.
- Every entry has transaction type, amount, currency, status,
  timestamp and source reference.
- Link transactions to booking, customer, project, plot and associate
  wherever relevant.
- Record who created, verified, approved and processed each
  transaction.
- Use database constraints to prevent invalid relationships and
  duplicate entries.
- Use database transactions for operations that create related
  financial records.
- Use idempotency keys or unique source references to prevent
  duplicate entries after retries.
- Do not use mutable totals as the only source of truth.
- Never delete completed financial transactions as a normal correction
  mechanism.

## Payment recording and verification

For the initial Phase 2 scope: - Support authorised office users
recording customer payments received outside the CRM. - Allow payment
references/details and supporting proof to be attached. - An authorised
office user must verify a payment before it counts as a verified
collection. - Preserve submitted payment details and the verification
decision. - Record verifier, timestamp, decision and rejection reason. -
A PA does not collect or verify customer payments. - A PA may see
permitted payment updates relevant to their customers and their own
commission. - Do not assume payment gateway integration is included.
Treat it as a separate scope decision unless approved.

## Part 2A completion criteria

- Financial domain model documented.
- Existing Phase 1 structures reviewed and reused where appropriate.
- Required migrations created and locally validated.
- Financial status transitions documented.
- Money precision and rounding approach documented.
- Idempotency and duplicate-prevention rules documented.
- Financial permission matrix drafted.
- Unresolved business rules listed without invented answers.
- No existing Phase 1 behavior broken.

---

# 6. Part 2B --- Commission Calculation Engine

**Objective:** Implement one server-side engine for direct and
leadership commission.

## Scope

1.  Commission rate configuration and versioning.
2.  Direct commission calculation.
3.  Full eligible upline traversal.
4.  Leadership commission calculation.
5.  Rank and hierarchy snapshots.
6.  Calculation breakdown and traceability.
7.  Duplicate calculation prevention.
8.  Calculation preview and authorised verification.
9.  Recalculation only through an explicit, auditable correction
    workflow.

## Calculation workflow

1.  A qualifying booking reaches the approved commission-calculation
    event.
2.  Validate booking and final agreed plot price.
3.  Identify direct selling associate from trusted server-side
    attribution.
4.  Load applicable approved rate configuration.
5.  Resolve sponsor hierarchy.
6.  Create direct seller's direct commission entitlement.
7.  Create separate leadership entitlement for every eligible upline.
8.  Store the full calculation and hierarchy snapshot.
9.  Record an audit event.
10. Make the result available for verification and commission
    statements.

The qualifying booking event and payout eligibility policy must be
confirmed. Commission calculation generation must remain separate from
payout approval and payment.

## Required commission record fields

Field Required information

---

Commission ID Unique immutable identifier
Source booking Booking ID and source reference
Customer Customer ID
Project/plot Project ID and plot ID
Beneficiary User ID, SG ID and associate identity
Direct seller User ID and SG ID
Beneficiary rank Rank snapshot at calculation time
Commission type DIRECT or LEADERSHIP
Hierarchy snapshot Ordered chain used
Commission base Final agreed plot price
Rate Applied percentage
Amount Calculated amount
Configuration version Approved rate version
Formula version Calculation logic version
Status Commission lifecycle status
Created at/by Timestamp and actor
Correction reference Adjustment/reversal reference, if any

## Part 2B completion criteria

- PA direct commission calculates at 4% of final agreed plot price.
- Leadership commission is generated for every eligible upline in the
  confirmed chain.
- AGM → TM → SPA → PA produces the documented 4%, 2%, 1%, 1%
  breakdown.
- Each beneficiary has a separate entitlement.
- Hierarchy, rank, rate and price snapshots are retained.
- Repeated requests do not create duplicate commission entries.
- Rate changes do not alter historical calculations.
- Unresolved inactive/missing-rank cases are blocked or handled only
  under an approved policy.
- Unit, database and integration tests cover calculation and
  persistence.

---

# 7. Part 2C --- Commission Statements and Individual Sales Incentives

**Objective:** Provide traceable commission views and implement the
approved individual sales incentive.

## 7.1 Commission management

Cover: - Direct commission. - Leadership commission. - Individual sales
incentive. - Investor sponsor commission. - Booking-wise calculation
details. - Associate-wise commission statements. - Pending, verified,
approved, payable and paid amounts. - Search, filters and exports. -
Adjustment and reversal history.

A commission entitlement is an individual amount for a beneficiary. It
is not the same as a statement or payout.

## 7.2 Commission statements

A commission statement is a period-based summary of an associate's
commission entries. It should show: - Statement period. - Associate
name, SG ID and rank. - Booking and customer references. - Direct
commission. - Leadership commission. - Incentives. - Adjustments and
reversals. - Generated, verified, approved, payable and paid amounts. -
Links to underlying commission entries.

Statements must be derived from underlying commission records. Do not
store a statement total as an independent financial truth.

## 7.3 Individual sales incentive

The company requirement is **₹3,000 per eligible plot when an associate
achieves 100% of their individual sales target**.

Implement: - Target creation and assignment. - Target period and
quantity. - Eligible plot count. - Achievement percentage. - Eligibility
result. - Incentive calculation records. - Verification and approval. -
Statement and payout linkage.

The incentive is its own commission type. Do not mix it into direct or
leadership commission.

### Incentive decisions still required

1.  Are targets monthly, quarterly, yearly or per campaign?
2.  Who can create and modify targets?
3.  Does reaching 100% make all eligible plots in the period
    incentive-eligible, or only plots sold after reaching 100%?
4.  What makes a plot eligible: booking approval, first verified payment
    or another event?
5.  How are cancellations and reversed bookings treated?
6.  Can a target be changed after its period begins, and who approves
    the change?

Do not assume answers. Production incentive generation must follow
approved rules.

## Part 2C completion criteria

- Statements reconcile to commission entitlement records.
- Every statement row links to its source calculation.
- Adjustments and reversals remain visible.
- Incentives follow approved target and eligibility rules.
- Associates see only their own permitted financial information.
- Office visibility follows the approved permission matrix.
- Exports match selected filters and displayed totals.

---

# 8. Part 2D --- Customer Accounts and Payment Ledger

**Objective:** Record customer booking values, collections, instalments,
outstanding amounts and receipts through an auditable transaction
history.

## Scope

- Customer booking amount and final agreed price.
- Payment schedule and instalments.
- EMI schedule/records, if confirmed in scope.
- Payment submission by authorised office users.
- Payment proof and reference details.
- Payment verification and rejection.
- Verified collections.
- Outstanding and overdue amounts.
- Receipts.
- Booking-linked financial history.
- Investor investment receipts where relevant.

## Payment lifecycle

Use an explicit lifecycle, for example:

`RECORDED → PENDING_VERIFICATION → VERIFIED`

A rejected payment retains its record and rejection reason. If a
verified payment later needs correction, use a reversal or adjustment
entry. Do not delete the original payment.

Final status names may follow existing repository conventions, but
transitions must be explicit and tested.

## Payment record fields

- Payment ID.
- Customer ID.
- Booking ID.
- Project and plot references.
- Amount and currency.
- Payment date and method.
- External transaction/reference number, if available.
- Proof/document reference, if supplied.
- Recorded by.
- Verification status.
- Verified/rejected by.
- Verification timestamp.
- Rejection reason.
- Reversal/adjustment reference, if applicable.
- Created and updated timestamps.

## Payment permissions

- PA cannot collect, create, verify, approve or modify customer
  payments.
- PA can view permitted payment status information relevant to their
  customers and their own commission.
- Authorised office users can record and verify payments according to
  the permission matrix.
- Associates must not access private payment proofs or unrelated
  financial records unless explicitly authorised.
- Enforce permissions server-side.

## EMI and instalment scope

The system must record instalments and outstanding balances. Whether it
must automatically calculate EMI schedules, interest, late fees,
penalties or financing terms is not confirmed. Do not build
loan-servicing functionality without an explicit requirement.

## Part 2D completion criteria

- Payments link to the correct customer and booking.
- Payment proof is access-controlled.
- Only authorised office users can verify payments.
- Rejected and reversed payments preserve history.
- Verified collections and outstanding balances reconcile with payment
  records.
- Duplicate payment submissions and verification requests are handled
  safely.
- PA permissions are tested at API and database levels.

---

# 9. Part 2E --- Payout Management

**Objective:** Convert approved commission entitlements into controlled,
traceable payout transactions.

## 9.1 Separate concepts

1.  **Commission entry:** One beneficiary's entitlement from one source
    transaction.
2.  **Commission statement:** A period-based summary of commission
    entries.
3.  **Payout batch:** A group of approved commission entries selected
    for payment.
4.  **Payout transaction:** The actual disbursement to an associate.
5.  **Payment proof:** Evidence/reference for the disbursement.

One payout may settle multiple commission entries. A commission entry
must not be paid twice.

## 9.2 Payout lifecycle

`GENERATED → VERIFIED → APPROVED → PAYABLE → PAID`

- **Generated:** Commission calculation created the entitlement.
- **Verified:** An authorised office user checked source booking,
  beneficiary, hierarchy snapshot, rate and amount.
- **Approved:** An authorised approver approved the entitlement or
  payout batch.
- **Payable:** The approved amount is eligible for disbursement.
- **Paid:** Disbursement is completed and payment reference/proof is
  recorded.

Support rejected or correction-required outcomes with reasons where
permitted. Do not silently move a rejected record to an earlier status;
use an explicit correction/resubmission action with history.

## 9.3 Separation of duties

- A user must not approve their own payout.
- Verification, approval and payment execution must be separately
  attributable.
- The same person must not perform conflicting stages where company
  policy prohibits it.
- Enforce rules server-side and with transactional checks.
- Approval must be conditional on the payout remaining in the expected
  state.
- Concurrent approvals must not create duplicate approvals or
  payments.

## 9.4 Payout capabilities

- Individual associate payout statements.
- Bulk payout batch generation.
- Individual payout processing.
- Selection of approved unpaid commission entries.
- Partial payout support, subject to company policy.
- Payment method/reference.
- Payment date.
- Payment proof upload.
- Paid-by, verifier and approver details.
- Rejection/correction reason.
- Complete payout history.
- Associate notifications, if delivery is enabled.
- Search and filters by date, associate, rank, project, status and
  payout reference.

### Partial payouts

The data model should support a payout settling only part of an approved
payable balance while preserving the remaining balance. Whether partial
payouts are enabled for users must be confirmed. Never mark the full
commission entry paid when only part has been disbursed.

### Payout decisions required

Confirm: - Who verifies: Admin, Super Admin or both? - Who approves:
Admin, Super Admin or Super Admin only? - Who records actual payment? -
Can the same Admin perform all three stages? - Is Super Admin approval
required above a threshold? - Are payouts weekly, monthly, on demand or
manually initiated? - Are partial payouts allowed?

Until confirmed, implement role-aware workflow foundations but do not
invent final authority rules.

## Part 2E completion criteria

- Only approved payable commission entries can be included.
- A commission entitlement cannot be settled more than once.
- Partial payouts preserve remaining payable balance.
- Verification, approval and payment execution are separately audited.
- Self-approval is prevented.
- Concurrent operations cannot create duplicate financial records.
- Payment reference, date and proof are retained.
- Completed payout records cannot be deleted or silently overwritten.

---

# 10. Part 2F --- Cancellation, Refunds and Investor Sponsor Commission

## 10.1 Cancellation and refund management

The supplied company rule is:

`Refund = Amount Paid − Commission − GST − Government Fee`

The system must preserve the breakdown of every component. Do not store
only the final refund amount.

### Required workflow

1.  Record cancellation request and reason.
2.  Link it to original booking, customer, project and plot.
3.  Retrieve authoritative payment history.
4.  Retrieve commission entries associated with the booking.
5.  Calculate proposed refund using the approved formula and approved
    source amounts.
6.  Show each deduction separately.
7.  Route for authorised approval.
8.  Record approval/rejection, actor, timestamp and reason.
9.  Record each refund disbursement, mode, reference and proof.
10. Update booking and plot status only at the approved workflow stage.
11. Preserve original booking, payment, commission and refund history.

### Existing company policy

Commission already paid is **not clawed back** when the booking is
cancelled later.

### Unresolved cancellation rules

Treatment of generated, verified, approved or payable commission that
has **not yet been paid** is not confirmed. Do not assume that unpaid
commission is automatically deducted from the refund or automatically
reversed.

Confirm: - Whether generated but unverified commission is reversed. -
Whether verified but unapproved commission is reversed. - Whether
approved/payable but unpaid commission is reversed. - Whether GST and
government fee deductions use actual collected amounts or predefined
amounts. - What happens if a deduction was not collected. - Who approves
cancellation and refund. - Whether refunds can be paid in multiple
instalments. - How to handle a negative refund calculation.

Use explicit adjustment/reversal records. Never delete the original
booking or payment.

## 10.2 Investor sponsor commission

The supplied requirement is: - Investor registration may contain an
optional Sponsor Code. - Sponsor commission is 5% of the investor's
investment. - Commission is generated only after the company receives
and verifies the investment payment. - It is separately identifiable
from property sales commission. - It follows the normal commission
verification, approval, statement and payout workflow.

**Formula:**

`Investor Sponsor Commission = Verified Eligible Investment Amount × 5%`

Resolve sponsor from trusted stored investor sponsorship attribution. Do
not trust a sponsor ID submitted by a client during commission
generation.

### Investor sponsor decisions required

- Does 5% apply to every top-up or only the initial investment?
- Is the base gross investment or net amount received after
  deductions?
- What happens if an investment is refunded or reversed?
- What happens if sponsor is suspended/disabled before approval?
- Is sponsor fixed at registration, and can an investor have multiple
  sponsors?

Do not generate commission before payment verification. Do not silently
change sponsor attribution after an investment is recorded.

## Part 2F completion criteria

- Cancellation requests preserve original records.
- Refunds show complete calculation breakdown.
- Refund approval and disbursement are separately recorded.
- Paid commission is not clawed back under the stated policy.
- Unpaid commission treatment follows an approved rule.
- Investor sponsor commission is generated only after verified
  eligible investment.
- Investor commission uses a separate commission type and normal
  payout workflow.
- Reversals and refunds are idempotent and auditable.

---

# 11. Part 2G --- Financial Dashboards, Reports, Reconciliation and UAT

**Objective:** Provide consistent financial visibility and prove that
displayed totals reconcile to underlying records.

## 11.1 Admin and Super Admin dashboard metrics

---

Metric Meaning

---

Total sales Confirmed eligible property sales

Total collection Verified money received

Outstanding Customer money still due

Commission generated All calculated commission
entitlements

Commission pending Awaiting verification or approval

Commission payable Approved and ready for payout

Commission paid Successfully disbursed

Refunds Approved and processed refunds

Investor commission Sponsor commission on verified
eligible investments

---

Total sales must not be confused with total collections. Booking value
is not the same as money received.

## 11.2 Required reports

- Project-wise sales and collections.
- Booking-wise payment history.
- Customer outstanding balances.
- Associate-wise direct commission.
- Associate-wise leadership commission.
- Commission by rank.
- Commission by project and plot.
- Commission generated, verified, approved, payable and paid.
- Associate commission statements.
- Individual sales target and incentive report.
- Investor sponsor commission report.
- Payout batch and payout history.
- Refund and cancellation report.
- Commission adjustment and reversal report.
- Rate/configuration change history.
- Payment verification and rejection report.
- Financial reconciliation report.

## 11.3 Filters and exports

Support relevant combinations of: - Date range. - Project. - Plot. -
Associate. - Rank. - Customer. - Commission type. - Payment status. -
Commission status. - Payout status. - Investor. - Transaction reference.

Exports must use the same server-side filters and authorization as
displayed reports. Never export records the requester cannot access
through the API.

## 11.4 Reconciliation

At minimum, reconcile: - Booking final agreed price against booking
records. - Verified customer collections against payment records. -
Outstanding balance against booking amount and verified collections,
adjusted for approved reversals/refunds. - Commission statement totals
against commission entitlement records. - Payout totals against settled
commission entries and payout transactions. - Refund totals against
approved refund and disbursement records. - Investor commission against
verified eligible investment records.

Dashboards must aggregate authoritative commission entries, not
calculate commission independently.

## 11.5 Mandatory end-to-end test cases

1.  PA sells a plot: PA receives 4% direct commission.
2.  PA sells under SPA: PA receives 4% direct and SPA receives 2%
    leadership.
3.  PA sells under SPA → TM → AGM: PA 4%, SPA 2%, TM 1%, AGM 1%, subject
    to unresolved eligibility policies.
4.  Sales under each supported direct-selling rank.
5.  EBP/CBP direct sale while direct rates remain unconfirmed:
    generation is blocked or marked awaiting configuration; no guessed
    rate.
6.  Missing rank in upline.
7.  Inactive or suspended upline.
8.  Associate promoted after commission snapshot.
9.  Sponsor relationship changes after commission snapshot.
10. Customer pays in instalments: commission base remains full final
    agreed plot price.
11. Customer completes full payment.
12. Payment is rejected.
13. Verified payment is reversed.
14. Booking cancelled before commission approval.
15. Booking cancelled after commission paid; paid commission is not
    clawed back.
16. Generated but unpaid commission follows approved cancellation
    policy.
17. Associate reaches 100% target under approved incentive rule.
18. Investor makes verified investment.
19. Investor payment remains pending/unverified; no sponsor commission
    generated.
20. Investor top-up under approved policy.
21. Payout verified, approved and paid.
22. User attempts to approve own payout.
23. Partial payout leaves correct remaining payable balance, if enabled.
24. Duplicate payment submission.
25. Duplicate commission-generation request.
26. Two office users attempt to approve same payout simultaneously.
27. User attempts to access another associate's unauthorised financial
    records.
28. Export is attempted with unauthorised filters or record IDs.

**Expected evidence:** source transaction, commission base, applied
rate, hierarchy/rank snapshot, calculation, beneficiary, status
transitions, actor, timestamps and audit history.

## Part 2G completion criteria

- Dashboards reconcile with source financial records.
- Reports and exports use consistent filters and totals.
- Role-based access is tested for each relevant account type and rank.
- Duplicate and concurrent operations are tested.
- Required UAT scenarios pass.
- Finance/business owner approves sample calculations.
- End-to-end financial sign-off is recorded.

---

# 12. Financial Permissions and Audit

## 12.1 Permission principles

- Super Admin has global financial visibility and configuration
  authority, subject to company policy.
- Admin can perform authorised operational financial tasks.
- Associates can view their own permitted commission and payout
  information.
- PA cannot collect or verify customer payments.
- Higher-ranking associates may see downline financial summaries only
  where explicitly authorised.
- Associates cannot edit commission rates.
- Associates cannot approve their own payouts.
- Customer and Investor records follow established Phase 1 attribution
  and access rules.
- Enforce all financial permissions server-side. Hiding a UI control
  is not authorization.

The exact visibility of downline summaries, office-wide customer payment
access and payout authority must be confirmed before production use.

## 12.2 Audit requirements

Record events for: - Commission calculation generation. - Commission
verification, approval and rejection. - Commission adjustment and
reversal. - Rate creation, update, activation and retirement. - Target
creation and modification. - Payment record creation. - Payment
verification and rejection. - Payment reversal. - Cancellation request
and decision. - Refund calculation, approval, rejection and
disbursement. - Payout batch creation. - Payout verification, approval,
rejection and payment. - Investor investment verification. - Investor
sponsor commission generation and adjustment. - Financial report/export
actions where required. - Failed unauthorized financial actions.

Each event should retain actor user ID and SG ID where applicable,
action type, entity type and ID, timestamp, relevant before/after values
or safe change summary, reason/comment where required, and
request/correlation reference where available.

Never put passwords, invitation tokens, access tokens, bank credentials
or other secrets in audit metadata.

Financial records must not be silently deleted or overwritten. Protect
audit/ledger behavior at database level and test with actual database
roles.

---

# 13. Technical and Data Integrity Requirements

## 13.1 Database and migrations

- Supabase PostgreSQL is the source of truth.
- Add schema changes through ordered SQL migrations.
- Do not make undocumented manual production database changes.
- Use foreign keys and constraints for financial relationships.
- Use unique constraints to prevent duplicate source commission
  generation and duplicate payout settlement.
- Use transactions for multi-record financial operations.
- Review RLS and grants for every new financial table.
- Test with real authenticated Supabase users and roles.
- Limit service-role access to trusted server-side operations.

## 13.2 Money, precision and rounding

- Store INR values using integer paise or PostgreSQL `NUMERIC` with
  explicitly chosen precision and scale.
- Do not use JavaScript floating-point arithmetic as the authoritative
  money calculation mechanism.
- Define rounding centrally and use it consistently.
- Store the original base, rate, calculation result as needed for
  traceability, and final rounded amount.
- Ensure beneficiary entitlement totals reconcile with
  statement/report breakdowns.
- Do not round each screen's calculation independently.

The exact rounding mode and precision must be documented and tested
before production calculations are enabled.

## 13.3 Idempotency and concurrency

Financial operations must be safe under retries and concurrent
requests: - A booking must not generate duplicate commission
entitlements. - A payment must not be recorded twice from the same
external reference without an authorised duplicate-resolution
workflow. - Two users approving the same payout must not both succeed. -
A payout must not settle the same commission entitlement twice. - A
reversal must not be applied twice.

Use database uniqueness, conditional updates, transactions and
idempotency keys. Do not rely only on frontend button disabling.

## 13.4 API design

Follow existing API versioning, response, validation, error and
authorization conventions.

Financial capabilities may include: - Commission configuration and rate
history. - Commission calculation preview/generation. - Commission
listing and detail. - Commission statements. - Targets and incentive
records. - Customer payment recording and verification. - Ledger and
account summaries. - Payout batches and payout decisions. -
Refund/cancellation workflow. - Investor investment verification and
sponsor commission. - Financial dashboards and reports.

These are capability suggestions, not a requirement to create every
route exactly as named. Inspect existing APIs and avoid duplicate or
overly generic endpoints.

Validate all inputs server-side. Never trust client-supplied
beneficiary, sponsor, commission rate, amount, rank, status, verifier,
approver or paid-by identity when it can be derived from authenticated
context or trusted records.

---

# 14. Business Decisions Required Before Production Financial Operations

Developers must not guess or silently choose an interpretation.

---

                           No. Decision              Required confirmation

---

                             1 Commission            At what booking
                               calculation event     status/event is
                                                     full-price commission
                                                     generated?

                             2 Commission payout     Does commission become
                               eligibility           payable after booking
                                                     approval, first
                                                     verified payment, full
                                                     payment or another
                                                     event? Calculation
                                                     amount remains full
                                                     final agreed price
                                                     regardless of
                                                     instalments.

                             3 Inactive upline       Is an
                                                     inactive/suspended
                                                     upline skipped, held,
                                                     forfeited or passed
                                                     upward?

                             4 Missing rank          Does next existing
                                                     upline receive only
                                                     their own leadership
                                                     rate or another amount?

                             5 Hierarchy freeze      Which event freezes
                               event                 hierarchy and rank
                                                     snapshot?

                             6 EBP direct rate       What exact direct
                                                     commission percentage
                                                     applies?

                             7 CBP direct rate       What exact direct
                                                     commission percentage
                                                     applies?

                             8 Incentive period      Monthly, quarterly,
                                                     yearly or another
                                                     period?

                             9 Incentive eligibility Does ₹3,000 apply to
                                                     all eligible plots in
                                                     period after reaching
                                                     100%, or only
                                                     subsequent plots?

                            10 Eligible plot         Which event makes a
                                                     plot count toward
                                                     target?

                            11 Target authority      Who creates/changes
                                                     targets, and can they
                                                     change after period
                                                     begins?

                            12 Payout verifier       Which role verifies
                                                     payout calculations?

                            13 Payout approver       Which role approves
                                                     payout
                                                     batches/transactions?

                            14 Payment executor      Which role records a
                                                     payout as paid?

                            15 Separation of duties  Must verification,
                                                     approval and payment
                                                     execution always be
                                                     performed by different
                                                     people?

                            16 Payout schedule       Weekly, monthly, on
                                                     demand or manually
                                                     initiated?

                            17 Partial payouts       Are partial payouts
                                                     permitted?

                            18 Payment methods       Which customer payment
                                                     methods must be
                                                     recorded?

                            19 Verification evidence What proof/reference is
                                                     mandatory for each
                                                     method?

                            20 Payment gateway       Is integration
                                                     required, or is
                                                     office-recorded payment
                                                     with manual
                                                     verification
                                                     sufficient?

                            21 EMI                   Record instalments
                                                     only, or calculate EMI,
                                                     interest, penalties and
                                                     late fees?

                            22 Unpaid commission on  How are generated,
                               cancellation          verified, approved or
                                                     payable but unpaid
                                                     commissions treated?

                            23 Refund deductions     Are GST/government fee
                                                     deductions actual
                                                     collected amounts or
                                                     predefined values?

                            24 Refund approval       Which role approves
                                                     cancellations and
                                                     refunds?

                            25 Partial refunds       Can refunds be
                                                     disbursed in multiple
                                                     transactions?

                            26 Investor top-ups      Does 5% apply to every
                                                     additional investment?

                            27 Investor commission   Gross investment or net
                               base                  verified amount
                                                     received?

                            28 Investor              What happens to sponsor
                               refund/reversal       commission if
                                                     investment is
                                                     refunded/reversed?

                            29 Investor sponsor      Is sponsor fixed at
                                                     registration, and can
                                                     investor have multiple
                                                     sponsors?

                            30 Financial visibility  Which associate ranks
                                                     may view which downline
                                                     summaries?

                            31 Office visibility     Which office roles can
                                                     see all customer,
                                                     investor, payment and
                                                     payout information?

                            32 Rounding              What precision and
                                                     rounding mode apply to
                                                     commission/refund
                                                     calculations?

                            33 Accounting boundary   Is CRM the company
                                                     accounting system of
                                                     record, or does it
                                                     track CRM-side
                                                     collections, commission
                                                     liabilities, refunds
                                                     and payouts while
                                                     accounting remains
                                                     elsewhere?

---

The approved direct/leadership structure, all-upline principle, final
all-inclusive plot price as commission base, and full-price calculation
regardless of instalments are defined in this plan. Do not reopen these
rules without an explicit business change.

---

# 15. Development Order and Monitoring

---

Order Part Priority Required review
evidence

---

1 2A --- Financial Critical Schema, migrations,
foundation and policy register,
rules permission matrix

2 2B --- Commission Critical Calculation examples,
calculation snapshots,
engine duplicate/concurrency
tests

3 2C --- Statements High Reconciled statements,
and incentives approved incentive
rules and tests

4 2D --- Customer Critical Payment lifecycle,
accounts and verification, balances
payment ledger and RLS tests

5 2E --- Payout Critical Approval workflow,
management payout batch, proof and
concurrency tests

6 2F --- Critical Refund breakdowns,
Cancellations, reversal tests and
refunds and verified-investment
investor tests
commission

7 2G --- Reports, Critical Reconciled exports,
reconciliation end-to-end tests and
and UAT sign-off

---

## 15.1 Required handover at the end of each part

The coding agent must provide: 1. What was implemented. 2. Existing
code/schema reused. 3. Files and migrations changed. 4. API routes added
or changed. 5. Tables, constraints, indexes, RLS and grants changed. 6.
Authorization rules implemented. 7. Tests added and exact results. 8.
Known limitations and unresolved decisions. 9. Manual verification
steps. 10. Whether the part is ready for review or blocked.

Do not begin a dependent part until the current part's acceptance
criteria pass unless the project owner explicitly approves parallel
work.

## 15.2 Git and deployment discipline

- Work on the designated development branch.
- Keep changes scoped to one Phase 2 part at a time.
- Do not deploy unfinished financial functionality to production.
- Apply migrations to a development Supabase project first.
- Verify migrations against a clean/local database and development
  database.
- Never run destructive production migrations without explicit
  approval and a backup/recovery plan.
- Keep production and staging data isolated.
- Do not use real customer financial data in local test fixtures.
- Store secrets in environment variables; never commit them.

---

# 16. Testing Strategy

## Unit tests

Test: - Direct commission rate lookup. - Leadership commission rate
lookup. - Full hierarchy traversal. - Final-price commission base. -
Full-price calculation regardless of instalment amount. - Rank and rate
snapshot behavior. - Commission rounding. - Incentive calculation under
approved rules. - Refund breakdown. - Investor sponsor commission. -
Status transition validation.

## Database integration tests

Test: - Migration application and ordering. - Foreign keys and
uniqueness constraints. - RLS with real authenticated users. - Associate
hierarchy reads. - Commission creation and persistence. - Snapshot
immutability. - Payment recording and verification. - Payout approval
and settlement. - Reversal and adjustment transactions. - Audit
protection. - Concurrent operations and idempotency.

## API and end-to-end tests

Test complete workflows: - Admin records a customer payment and another
authorised user verifies it. - Booking reaches the approved commission
event. - PA direct commission and all eligible upline commissions are
generated. - Associate views their commission statement. - Office user
verifies and approves commission. - Payout batch is created and
processed. - Payment proof is recorded. - Cancellation and refund are
processed. - Investor payment is verified and sponsor commission
generated. - Unauthorised associate attempts to access another
associate's financial records. - User attempts to approve their own
payout. - Duplicate and concurrent requests are safely rejected or
reconciled.

## Quality gates

Before marking a part complete, run relevant: - Unit tests. - Database
integration tests. - API/E2E tests. - TypeScript typecheck. - Lint. -
Production build. - Migration validation. - RLS/authorization tests. -
`git diff --check`.

Report actual results. Do not claim a test passed if it was not run.

---

# 17. Phase 2 Final Acceptance Criteria

Phase 2 is not complete merely because screens or endpoints exist. It
can be accepted only when:

- Direct commission uses final agreed all-inclusive plot price.
- Direct seller receives approved direct rate.
- Every eligible upline in sponsor chain receives approved leadership
  rate.
- AGM → TM → SPA → PA produces the documented breakdown.
- Rank, hierarchy, rate, base and formula snapshots are preserved.
- Customer instalment patterns do not change the full-price commission
  base.
- No unresolved rank, eligibility or payout rule is silently assumed.
- Commission statements reconcile with commission records.
- Incentives follow approved target and eligibility rules.
- Investor sponsor commission is generated only after verified
  eligible investment.
- Payouts follow approved verification/approval/payment workflow.
- No user can approve their own payout.
- Partial payouts, if enabled, preserve remaining payable amount.
- Customer collections, outstanding balances, refunds and commission
  liabilities reconcile.
- Cancellation and reversal cases preserve financial history.
- Duplicate requests and concurrent approvals cannot create duplicate
  entries.
- Permissions are enforced server-side and verified against the
  database.
- Reports and exports reconcile with underlying transactions.
- Audit history is complete and protected against unauthorised
  modification/deletion.
- Mandatory unit, integration, API and E2E tests pass.
- Finance/business owners approve sample calculations.
- End-to-end UAT and final Phase 2 sign-off are recorded.

---

# 18. Instructions to the Coding Agent

You are implementing Phase 2 of Signature Developers CRM.

Before writing code:

1.  Read `AGENTS.md`, `README.md`, `Phase_1_Plan.md`, `Phase_2_Plan.md`
    and `TechStack.md`.
2.  Inspect repository, migrations, schema, APIs, services,
    authorization helpers and tests.
3.  Produce a concise gap analysis showing what Phase 1 already provides
    and what Phase 2 must add.
4.  Identify existing booking, payment, contribution, customer, investor
    and hierarchy structures before creating new ones.
5.  Identify contradictions between current code and this plan. Do not
    silently overwrite working Phase 1 behavior.
6.  List unresolved decisions that affect the requested part.
7.  Propose database/API design for the current part before
    implementation.

During implementation:

- Work only on the requested Phase 2 part.
- Do not implement all Phase 2 modules in one task.
- Reuse existing code and conventions.
- Do not rewrite working Phase 1 systems without documented reason and
  approval.
- Do not invent rates, financial policies, eligibility rules or
  approval authority.
- Never trust client-supplied financial amounts, rates, rank,
  hierarchy, sponsor, beneficiary, approval status or actor identity
  when these can be derived from trusted records.
- Keep financial calculations centralized and server-side.
- Preserve immutable calculation and transaction history.
- Use database transactions, constraints and idempotency for financial
  writes.
- Enforce authorization in server-side code and database policies.
- Keep implementation as simple as possible while meeting correctness,
  security and audit requirements.
- Do not add unnecessary services, queues, Redis, Kafka,
  microservices, event sourcing or accounting abstractions without a
  demonstrated requirement.
- Do not build frontend functionality during a backend-only task.
- Do not mark a feature complete based only on mocks or unit tests
  when database integration is required.

At the end of the task, provide the handover evidence listed in Section
15.1 and report blockers honestly.

**Final implementation rule:** Financial formulas and policies must
match the approved rules in this document. If a required rule is
unresolved, stop the affected production behavior, explain the missing
decision and request approval. Do not guess.
