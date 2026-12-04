# Signature Developers CRM --- Phase 2

## Commission, Accounts, Payouts & Financial Management

**Document type:** Developer handover / Phase 2 scope\
**Version:** 1.0\
**Date:** 2 December 2026\
**Project:** Signature Developers Real Estate CRM

---

## 1. Phase 2 Objective

Phase 2 completes the financial calculation and management capabilities
of Signature Developers CRM. Its scope includes commission calculation,
commission statements, payout management, accounts and financial ledger,
cancellations and refunds, investor sponsor commission, financial
reporting, permissions and auditability.

Financial accuracy and transaction traceability are the highest
priorities. Build one central financial calculation engine; do not
duplicate or hard-code formulas separately across dashboards,
statements, reports and payout screens.

## 2. Phase 2 Modules

1.  Commission Calculation Engine
2.  Commission Management
3.  Leadership Commission
4.  Individual Sales Incentive
5.  Payout Management
6.  Accounts and Financial Ledger
7.  Cancellation and Refund Management
8.  Investor Sponsor Commission
9.  Financial Dashboards and Reports
10. Financial Permissions, Audit Trail and Reconciliation

## 3. Fixed Commission Structure

The following is the company's confirmed commission structure and must
be loaded as the initial approved configuration.

Rank Direct sales commission Leadership commission

---

PA 4% ---
SPA 6% 2%
TM 7% 1%
AGM 8% 1%
BM 8.50% 0.50%
RBM 8.75% 0.25%
ZBM 9% 0.25%
EBP As per company policy 0.25%
CBP As per company policy 0.25%

### Configuration requirements

- Rates must be configurable through authorised Super Admin settings.
- Load the rates above as the initial approved configuration.
- Every rate change must record previous and new values, effective
  date, user, timestamp and reason.
- Rate changes must not silently recalculate historical transactions.
- Preserve the rank and rate used when each commission was calculated.

## 4. Direct Commission Calculation

When an associate brings a customer and the customer purchases a plot:

- Record the associate as the direct selling associate.
- Obtain the direct commission rate from the approved configuration.
- Link the commission to the specific booking and customer.
- Calculate using the commission base approved by the company.
- Display the result in the associate's commission statement.

**Illustrative example only:** If the approved commission base were
₹10,00,000 and the PA rate were 4%, the illustrative PA commission would
be ₹40,000. ₹10,00,000 is not a confirmed commission base. The company
must approve whether the base is plot basic value, discounted value,
total booking value or another amount.

## 5. Leadership Commission

Identify eligible uplines through the permanent referral/sponsor
hierarchy and calculate leadership commission according to the approved
policy.

Illustrative example: PA is the direct seller and receives 4%; an
eligible SPA upline may receive 2%. The illustrative combined rate is
6%, subject to the approved base and eligibility rules.

Developer requirements: - Resolve the upline chain using permanent
referral/sponsor relationships. - Apply the approved leadership rate to
each eligible rank. - Do not automatically pay every upline without
checking eligibility. - Do not invent missing-rank, inactive-upline or
skipped-level rules. - Store a calculation breakdown for each
beneficiary and booking.

## 6. Individual Sales Incentive

The confirmed structure provides **₹3,000 per eligible plot sold when
the associate achieves 100% of their individual sales target**.

Implement target achievement tracking, eligible sales count, incentive
eligibility calculation, incentive statement entries, verification,
approval and payout.

The exact definition of an eligible plot and whether the incentive
applies retrospectively to all eligible sales in the target period or
only to sales after reaching the target must be confirmed before
implementation.

## 7. Commission Management

Create a complete module covering: - Direct commission. - Leadership
commission. - Individual sales incentive. - Investor sponsor
commission. - Booking-wise calculation details. - Associate-wise
commission statements. - Pending, approved, payable and paid amounts. -
Search, filters and exports. - Adjustment and reversal history.

### Required commission record fields

Field Required information

---

Associate Name and Associate ID
Rank Rank applicable at transaction time
Booking Booking ID
Customer Customer name and ID
Project / Plot Project name and plot number
Commission type Direct / Leadership / Incentive / Investor Sponsor
Commission base Approved calculation amount
Rate Applied percentage or fixed incentive
Commission amount Calculated amount
Status Current commission status
Calculation reference Formula/configuration version
Created at Timestamp
Adjustment history Approved correction or reversal

Preserve the rank and rate used at transaction time even if the
associate is promoted later.

## 8. Payout Management

Implement the complete payout lifecycle:

**Generated → Verified → Approved → Payable → Paid**

1.  **Generated:** Commission is calculated and a statement entry is
    created.
2.  **Verified:** An authorised office user checks the calculation and
    source transaction.
3.  **Approved:** An authorised approver approves the payout.
4.  **Payable:** The amount is eligible for disbursement.
5.  **Paid:** Payment is completed and its reference/proof is recorded.

Required features: - Individual associate payout statements. - Bulk
payout generation. - Individual payout processing. - Payment reference
number and date. - Bank/payment transaction details. - Payment proof
upload. - Paid-by, verifier and approver details. - Rejected or
correction-required status with reason, if enabled by approved
workflow. - Complete payout history. - Notifications to the relevant
associate.

Completed payout records must not be deleted or silently overwritten.
Corrections must use auditable adjustment/reversal entries.

## 9. Accounts and Financial Ledger

The Accounts module is separate from an associate's commission
statement. Track: - Customer booking amounts. - Customer instalments and
EMI. - Verified customer collections. - Pending and overdue payments. -
Receipts generated. - Refunds and cancellations. - Commission generated,
approved and paid. - Outstanding commission liability. - Investor
receipts and sponsor commission.

Every transaction must have a unique reference and be linked to its
original booking, customer, project, plot and relevant associate
wherever applicable.

**PA payment boundary:** A PA does not collect or verify customer
payments. The customer pays through their own account, and authorised
office users verify it. The PA may see relevant customer payment updates
and their own commission information according to permissions.

## 10. Cancellation and Refund Management

The existing company rule specifies:

**Refund = Amount Paid − Commission − GST − Government Fee**

Required workflow: - Record cancellation request and reason. - Route it
for authorised approval. - Calculate and display the refund breakdown. -
Record each deduction separately. - Record refund mode, reference and
proof. - Update booking and plot status after approval. - Preserve
original booking and payment history. - Maintain a full audit trail.

**Existing policy:** Commission already paid is not clawed back on a
later cancellation.

Distinguish commission that is generated, verified, approved, payable
and already paid when processing a cancellation. The treatment of
generated but unpaid commission must be confirmed before implementation.

## 11. Investor Sponsor Commission

The existing requirement states: - Investor registration may contain an
optional Sponsor Code. - Sponsor commission is 5% of the investor's
investment. - Commission is generated only after the company receives
and verifies the investment payment. - It follows the normal commission
and payout workflow. - It must be separately identifiable from property
sales commission.

Whether the 5% applies to additional/top-up investments must be
confirmed before implementation.

## 12. Financial Dashboards and Reports

### Admin and Super Admin dashboard metrics

Metric Meaning

---

Total sales Confirmed eligible property sales
Total collection Verified money received
Outstanding Customer money still due
Commission generated All calculated commission
Commission pending Awaiting verification/approval
Commission payable Approved and ready for payout
Commission paid Successfully disbursed
Refunds Approved and processed refunds
Investor commission Sponsor commission on verified investments

### Required report filters

Date range, project, plot, associate, rank, customer, commission type
and payout status.

Reports must reconcile with underlying transaction records. Exported
reports must reflect the same filters and totals shown on screen.

## 13. Permissions and Financial Audit

Mandatory requirements: - PA can see only their permitted commission and
payout details. - SPA and higher ranks can see only downline financial
summaries explicitly authorised by company policy. - Admin can perform
authorised operational financial tasks. - Super Admin has global
financial visibility and configuration authority. - No associate can
edit their own commission rate or approve their own payout. - Rate
changes must record who changed them, when and why. - Every commission
calculation must retain its breakdown and source transaction. - Every
approval, rejection, adjustment, reversal and payout must be
auditable. - Financial records must not be silently deleted or
overwritten. - Corrections must use an auditable adjustment/reversal
process. - Enforce access control server-side, not only by hiding UI
controls.

## 14. Client Decisions Required Before Coding

Developers must not guess or silently choose an interpretation. Obtain
written approval for each item.

---

                           No. Decision              Required confirmation

---

                             1 Commission base       Plot basic value,
                                                     discounted value,
                                                     total booking value
                                                     or another amount?

                             2 Charges               Are PLC, EDC, GST,
                                                     registration and
                                                     other charges
                                                     included or excluded?

                             3 Commission trigger    Booking approval,
                                                     first verified
                                                     payment or full
                                                     payment?

                             4 Partial payments      Proportionate
                                                     commission as
                                                     instalments arrive,
                                                     or only after full
                                                     payment?

                             5 Leadership chain      How many eligible
                                                     uplines receive
                                                     leadership commission
                                                     from one sale?

                             6 Missing rank          If a PA reports
                                                     directly to a TM,
                                                     does the TM receive
                                                     the listed leadership
                                                     rate, a rate
                                                     difference or another
                                                     amount?

                             7 Inactive upline       Is their commission
                                                     skipped, retained or
                                                     passed upward?

                             8 Promotion             If an associate is
                                                     promoted after
                                                     booking, which rank's
                                                     rate applies?

                             9 Incentive             After reaching 100%
                                                     target, does ₹3,000
                                                     apply to every
                                                     eligible plot in the
                                                     period or only
                                                     subsequent sales?

                            10 Cancellation          If commission is
                                                     generated but unpaid
                                                     when booking is
                                                     cancelled, should it
                                                     be reversed?

                            11 Investor top-ups      Does sponsor receive
                                                     5% on every
                                                     additional
                                                     investment?

                            12 Payout authority      Who verifies,
                                                     approves and marks
                                                     payouts as paid? Can
                                                     Admin do all stages,
                                                     or is Super Admin
                                                     approval required?

                            13 Payout timing         Weekly, monthly, on
                                                     demand or another
                                                     schedule?

                            14 EBP/CBP direct rate   What exact direct
                                                     commission rates
                                                     apply to EBP and CBP?

---

## 15. Mandatory Financial Test Cases

Demonstrate these cases with calculation breakdowns and audit history:

1.  PA sells a plot: direct 4% commission.
2.  PA sells under SPA: PA direct 4%, SPA leadership 2%, subject to
    eligibility.
3.  Sales under TM, AGM, BM, RBM, ZBM and higher ranks.
4.  Missing rank in the upline.
5.  Associate promoted after a booking.
6.  Customer makes partial payments.
7.  Customer completes full payment.
8.  Customer payment is rejected or reversed.
9.  Booking is cancelled before commission approval.
10. Booking is cancelled after commission has been paid.
11. Associate reaches 100% target and becomes incentive-eligible.
12. Investor makes a verified investment.
13. Investor payment remains pending/unverified.
14. Payout is verified, approved and paid.
15. Duplicate payment or duplicate commission-generation request.
16. Two office users attempt to approve the same payout simultaneously.

**Expected evidence:** Each test must show source transaction,
commission base, applicable rate, calculation, beneficiary, status and
audit history.

## 16. Recommended Development Sequence

    Order Development work                        Priority

---

        1 Finalise financial calculation rules    Critical
        2 Commission calculation engine           Critical
        3 Direct and leadership commission        Critical
        4 Commission statements                   High
        5 Incentive calculation                   High
        6 Investor sponsor commission             High
        7 Payout workflow and approvals           Critical
        8 Accounts and financial ledger           Critical
        9 Cancellation and refund calculations    Critical
       10 Financial reports and reconciliation    High
       11 Audit trail and permissions             Critical
       12 End-to-end UAT and financial sign-off   Critical

## 17. Message to Send the Developer

Hi,

We are starting **Phase 2 of Signature Developers CRM**. Phase 1 coding
is complete. Phase 2 is focused on completing the entire financial
calculation system, especially commission calculation, commission
management, payout management, accounts, refunds and financial
reporting.

This is the most critical part of the CRM. Please treat financial
accuracy and transaction traceability as the highest priorities.

### 1. Commission Calculation Engine

Implement automatic commission calculations based on the approved
company commission structure:

- PA: 4% direct
- SPA: 6% direct + 2% leadership
- TM: 7% direct + 1% leadership
- AGM: 8% direct + 1% leadership
- BM: 8.50% direct + 0.50% leadership
- RBM: 8.75% direct + 0.25% leadership
- ZBM: 9% direct + 0.25% leadership
- EBP: Direct commission as per company policy + 0.25% leadership
- CBP: Direct commission as per company policy + 0.25% leadership

These rates must be configurable from Super Admin settings.

### 2. Leadership Commission

The system must automatically identify eligible uplines using the
permanent referral/sponsor hierarchy and calculate leadership commission
according to the approved rules.

Do not assume missing-rank or inactive-upline logic. Keep these rules
configurable after client approval.

### 3. Individual Sales Incentive

Implement the ₹3,000 incentive per eligible plot when an associate
achieves 100% of their individual sales target.

The eligible plot definition and exact incentive-period calculation must
be confirmed before final implementation.

### 4. Commission Management

Create a complete commission module with direct commission, leadership
commission, individual sales incentive, investor sponsor commission,
booking-wise calculation details, associate-wise statements,
pending/approved/paid amounts, search, filters, exports and
adjustment/reversal history.

### 5. Payout Management

Implement the complete workflow:

**Generated → Verified → Approved → Payable → Paid.**

Record payment reference, date, proof, approver and person who processed
the payment. Do not allow deletion or silent modification of completed
payout records.

### 6. Accounts and Financial Ledger

Track verified customer collections, booking payments, EMI, outstanding
balances, receipts, refunds, commission liabilities and payouts.

Every transaction must be linked to its original customer, booking,
project and associate.

### 7. Cancellation and Refund

Implement the approved refund formula:

**Refund = Amount Paid − Commission − GST − Government Fee.**

Preserve all original booking and payment history. Commission already
paid must not be clawed back on later cancellation, as per the existing
company policy.

### 8. Investor Sponsor Commission

Sponsor receives 5% of an investor's investment after the company
receives and verifies the payment. This commission must appear
separately and follow the normal payout workflow.

### 9. Financial Dashboard and Reports

Create reports for total sales and verified collections, outstanding
customer payments, commission generated/pending/payable/paid, rank-wise
and associate-wise commission, project-wise financial performance,
investor sponsor commission, refunds/cancellations and payout history.

### 10. Security and Audit

Every financial calculation, rate change, approval, rejection,
adjustment and payout must be recorded in an audit trail.

Associates must not be able to edit their commission rates, approve
their own payouts or access unauthorised financial records.

### 11. Important Development Instruction

Please do not hard-code financial formulas into individual pages. Build
one central commission calculation engine and use it across dashboards,
statements, reports and payout screens.

Before implementation, share the calculation formula and sample outputs
for client approval. Any unresolved business rule must be listed for
clarification instead of being assumed.

We will conduct end-to-end financial testing before accepting Phase 2.

## 18. Phase 2 Acceptance Criteria

Phase 2 is not complete merely because the screens are visible. It can
be accepted only when:

- All commission rates match the approved company structure.
- Direct and leadership calculations produce approved results.
- Incentive calculations follow the signed-off eligibility rule.
- Investor sponsor commission is generated only after verified
  investment.
- Commission statements reconcile with calculation records.
- Payouts follow the authorised workflow and retain proof.
- Customer collections, refunds and commission liabilities reconcile
  with the ledger.
- Cancellation and reversal cases preserve financial history.
- Role permissions are enforced server-side.
- Duplicate requests and concurrent approvals do not create duplicate
  financial entries.
- All mandatory test cases pass.
- The client signs off on sample calculations and end-to-end UAT.

**Final rule:** No unresolved financial formula should be silently
decided by the developer. Every open business rule must be clarified and
approved before production use.
