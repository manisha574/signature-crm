# SIGNATURE DEVELOPERS --- REAL ESTATE CRM

## Master Product & Developer Handover README

**Business project:** Eco Vista, Dhanbad, Jharkhand\
**Product:** Signature --- Real Estate CRM\
**Prepared:** 29 November 2026\
**Version:** 1.0 --- Consolidated working baseline

> This README consolidates the SRS v1.2 Final (30 September 2026), the
> later Developer Workflow Specification (11 November 2026), client
> clarifications about roles/onboarding, the final payment workflow, and
> the latest rank-promotion criteria. Later explicit client instructions
> are treated as the current working rule where they change an earlier
> SRS rule. Anything marked **OPEN --- CLIENT DECISION REQUIRED** must
> not be guessed. Keep the signed SRS, agreement and quotation with this
> file.

------------------------------------------------------------------------

# 1. Product purpose and scope

Signature is a role-based real-estate CRM to manage projects, plot
inventory, customers, bookings, payments, receipts, EMI, associate
hierarchy, commissions, payouts, promotions, investors, reports,
notifications and settings.

The original SRS defines **19 modules and 122 functional requirements**:

  -----------------------------------------------------------------------
  Code                    Module                  Purpose
  ----------------------- ----------------------- -----------------------
  PLT                     Plot Inventory, Layout  Projects, plots,
                          & Status                layouts, availability,
                                                  status

  BKG                     Plot Booking Workflow   Reservation, booking
                                                  and confirmation

  CRM                     Customer CRM            Customer profile,
                                                  KYC/documents, source
                                                  and history

  CPT                     Customer Portal         Own bookings, EMI,
                                                  receipts and online
                                                  payment

  ACC                     Accounts, Money Receipt Payment entry,
                          & Ledger                receipts, ledger,
                                                  outstanding, expenses

  EMI                     EMI Tracking & Plot     Installments, missed
                          Recovery                EMI, alerts, Red
                                                  approval

  CAN                     Cancellation Management Cancellation, refund
                                                  and plot release

  ASC                     Associate & Hierarchy   Ranks,
                          Management              sponsor/referral, team
                                                  tree and onboarding

  ROL                     Dynamic Roles &         Role and
                          Permissions             View/Add/Edit/Delete
                                                  permissions

  SLS                     Sales Tracking          Sales by person, team,
                                                  rank, project and date

  COM                     Commission System       Direct, leadership,
                                                  incentive and investor
                                                  sponsor commission

  PAY                     Payout System &         Commission statement
                          Statement               and payout lifecycle

  CAR                     Career, Promotion &     Rank targets,
                          Target Tracking         eligibility and
                                                  approvals

  INV                     Investor Management     Investor profile,
                                                  investment and sponsor
                                                  attribution

  RPT                     Reports & Dashboard     Sales, collection,
                                                  outstanding, inventory,
                                                  payout, team reports

  NOT                     Notifications           In-app alerts and
                                                  approvals

  SET                     Settings & Masters      Ranks, commission,
                                                  targets, penalties,
                                                  payment modes

  AUT                     Authentication          Login, passwords,
                                                  sessions, lockout,
                                                  audit

  PGW                     Payment Gateway         Razorpay/gateway,
                                                  webhook, online
                                                  payment, reconciliation
  -----------------------------------------------------------------------

Main business lifecycle:

``` text
Admin creates Projects + Plots
          â†“
Customer / Investor / Associate onboarding
          â†“
Associate approval + joining conditions
          â†“
Customer enquiry â†’ plot selection â†’ booking
          â†“
Payment entry â†’ verification â†’ approval
          â†“
Money receipt â†’ ledger â†’ EMI / outstanding / reports
          â†“
Verified sale â†’ commission â†’ payout
          â†“
Team / sales criteria â†’ promotion eligibility alert
          â†“
Manual Admin or Super Admin promotion decision
```

# 2. Organisation hierarchy and account types

## 2.1 Current agreed structure

``` text
                         SUPER ADMIN
                 Full system control / global view
                              |
                            ADMIN
              Office operations / operational records
                              |
                    ASSOCIATE NETWORK
                              |
       PA â†’ SPA â†’ TM â†’ AGM â†’ BM â†’ RBM â†’ ZBM â†’ EBP â†’ CBP

       CUSTOMER                         INVESTOR
   Independent account              Independent account
   (not an associate rank)           (not an associate rank)
```

-   Super Admin and Admin are the two office-level authorities.
-   The later agreed model has **no separate Management, Accounts or
    Sales Admin/CRM login roles**. Admin handles office operations
    across these functions, with restricted visibility compared with
    Super Admin.
-   Multiple users may exist at each associate rank.
-   Customer and Investor are independent account types, not ranks.
-   Every user has an individual login. Do not use shared logins.

## 2.2 Super Admin permissions

-   View all users, roles, associate hierarchy, customers, investors and
    office records.
-   View global project/plot performance, bookings, revenue,
    commissions, payouts and audit history.
-   Create Admin accounts and permitted associate/customer/investor
    accounts.
-   Approve/reject associate registrations.
-   Approve/reject promotions.
-   Create/edit projects and plots; manage master data and plot status.
-   Manage role permissions, settings, account suspension/reactivation
    and audit history.
-   Monitor global payments, refunds, adjustments and reports.

## 2.3 Admin permissions and restrictions

Admin manages office operations: - Enquiries, appointments,
registrations, customers, investors, projects, plots, bookings and
assigned payment/receipt tasks. - Create customers, investors and
permitted associate accounts. - Create and maintain project/plot
inventory. - Approve/reject associate registration. **Admin approval
alone is sufficient; Super Admin approval is not additionally
required.** - Record, verify and approve office payments according to
the final payment policy. - Verify remote/manual payments, issue
receipts and handle operational follow-ups as authorised. - Review
promotion eligibility and promote only if this authority is enabled by
company policy.

Admin must not automatically inherit Super Admin's confidential global
analytics, unrestricted commission/payout intelligence or unrestricted
settings. Exact financial fields Admin may see are **OPEN --- CLIENT
DECISION REQUIRED**. Enforce this in backend APIs/database policies, not
just by hiding frontend widgets.

## 2.4 Associate recruitment permissions

  Current rank   May create associate ranks
  -------------- ----------------------------
  PA             None
  SPA            PA
  TM             SPA, PA
  AGM            TM, SPA, PA
  BM             AGM and all lower ranks
  RBM            BM and all lower ranks
  ZBM            RBM and all lower ranks
  EBP            ZBM and all lower ranks
  CBP            EBP and all lower ranks

Rules: - Associate cannot create equal or higher rank. - Every fully
activated associate can add Customers and Investors. - PA cannot create
associate IDs. - Associates cannot create/edit project or plot master
data. - Associates cannot approve their own registration, payment or
promotion.

## 2.5 Customer and Investor

**Customer:** own profile, bookings, plot, EMI, outstanding, payments,
receipts, notifications and enabled Pay Now. No access to other
customers' records.

**Investor:** own investor profile, verified investment, approved
return/payout information, property exploration and booking only if
specifically enabled. No access to other investors' records or associate
hierarchy.

Investor return formula, payout frequency and investment terms are
**OPEN**. Never invent returns or financial promises.

# 3. Permanent ID, referral and sponsor logic

Recommended ID format: `SG` + six digits, e.g.Â `SG000123`. Generate
using a database-safe unique sequence.

  -----------------------------------------------------------------------
  Field                               Rule
  ----------------------------------- -----------------------------------
  Permanent SG ID                     Unique and never changes

  Associate Referral ID               Same value as that associate's SG
                                      ID; do not create a second referral
                                      code

  Sponsor ID                          Separate field storing referring
                                      associate's SG ID

  Current Rank                        Changes only after approved
                                      promotion

  Account Type                        Admin / Associate / Customer /
                                      Investor

  Promotion History                   Previous rank, new rank, date,
                                      approver, reason
  -----------------------------------------------------------------------

Promotion must not create a new account or change SG ID, Referral ID,
Sponsor ID, downline, bookings or commission history. Customers and
Investors also get permanent SG IDs but no associate rank.

# 4. Associate joining and registration

Two joining routes are supported.

## 4.1 Method A --- Personal plot booking/payment

Applicant has personally booked a plot and paid the required joining
amount.

Required: - Applicant name and mobile - Proposed rank - Sponsor SG ID
(auto-filled from logged-in sponsor) - Project and plot from inventory -
Amount paid - UTR/transaction reference - Proof upload if required

``` text
Sponsor login â†’ Add Associate â†’ choose allowed junior rank
â†’ basic details â†’ Personal Plot Booking
â†’ project + plot + amount + UTR
â†’ validate rank/mobile/required fields
â†’ generate permanent SG ID + invitation
â†’ Pending Approval â†’ notify Admin AND Super Admin
â†’ either Admin OR Super Admin verifies and approves
â†’ payment confirmed received
â†’ applicant opens invitation and sets password
â†’ full permitted access
```

Entering a UTR is not proof that money has been received. Payment
remains pending until an authorised office user verifies it. After
approval and qualifying personal payment verification, full permitted
access is granted; no first-customer condition applies.

**OPEN:** Minimum qualifying amount/payment milestone for personal plot
joining.

## 4.2 Method B --- Customer Reference

Applicant does not personally buy a plot to join and will bring a
customer.

``` text
Sponsor login â†’ Add Associate â†’ choose allowed junior rank
â†’ basic details â†’ Customer Reference
â†’ no personal UTR required
â†’ generate permanent SG ID + invitation
â†’ Pending Approval â†’ notify Admin AND Super Admin
â†’ either Admin OR Super Admin approves
â†’ applicant opens invitation and sets password
â†’ limited dashboard + permitted plot view + Add Customer only
â†’ applicant adds at least one customer
â†’ full permitted access
```

Approval alone is not sufficient for full access on this route. Before
first customer addition, only the limited permitted actions are
available.

**OPEN:** Does any saved customer enquiry qualify, or must the customer
make a verified booking/payment? Do not assume a customer record is a
financially qualified sale.

## 4.3 Simple associate creation form

-   Applicant Name
-   Mobile Number
-   Rank to be created
-   Joining Method: Personal Plot Booking / Customer Reference
-   Sponsor SG ID (auto-filled/read-only)
-   For Personal Plot Booking only: Project, Plot, Amount,
    UTR/reference, optional proof

Avoid cluttering the first popup with unnecessary accounting fields.

## 4.4 Validation rules

  -----------------------------------------------------------------------
  Condition               If true                 If false
  ----------------------- ----------------------- -----------------------
  Creator rank may create Continue                Block with permission
  selected rank                                   message

  Mobile already exists   Show existing record    Continue
                          and authorised link     
                          flow                    

  Personal Plot Booking   Require project, plot,  Not applicable
                          amount and              
                          UTR/reference           

  Customer Reference      Do not require personal Not applicable
                          UTR                     

  Required details valid  Create pending request  Show field-level errors

  Already decided request Show final status       Allow authorised
                                                  decision

  Approved + personal     Full access             Restricted/pending
  payment verified                                

  Approved + first        Full access             Limited access
  customer added                                  
  (customer route)                                
  -----------------------------------------------------------------------

## 4.5 Approval --- Admin OR Super Admin

-   Same pending request appears in both queues.
-   First valid approval marks it Approved.
-   First valid rejection marks it Rejected and requires reason.
-   **No dual approval.**
-   Other authority sees final decision and audit history.
-   Backend must atomically accept only the first decision if both act
    concurrently.
-   Notify applicant and creator.
-   Rejected applicant remains restricted.

## 4.6 Invitation and password

-   Generate a unique secure token bound to the correct user.
-   Single-use, expiring and revocable.
-   Share actions may open WhatsApp/SMS/email with a pre-filled message;
    sender confirms sending.
-   Applicant opens link â†’ validate â†’ Congratulations screen â†’ show
    permanent SG ID â†’ enter/confirm new password â†’ save â†’ mark token
    used â†’ role/state-specific dashboard.
-   Expired, used, revoked or wrong-user token must be rejected.
-   Password stored as secure hash, never plain text.
-   Link expiry and resend policy are **OPEN**.
-   Automated SMS/WhatsApp sending is outside original contracted scope
    unless separately approved.

# 5. Customer and Investor onboarding

## 5.1 Who can add?

-   Admin and Super Admin can create them.
-   Every fully activated associate rank can add Customers and
    Investors.
-   Customer-reference associate in limited state can use Add Customer
    as the onboarding completion action; Investor creation is not part
    of this limited gate.
-   PA cannot create associate IDs.

## 5.2 Customer data

Capture as applicable: - Name, mobile, email, address - Project of
interest - Enquiry source - Interested plot/type - Creator/associate SG
ID - Visit/appointment/follow-up - KYC/document references only where
required

Validate mobile duplicates. Existing customer must go through authorised
link/reassignment; never silently overwrite original attribution.
Preserve original referring associate when customer books.

**OPEN:** When is customer login generated --- at customer creation,
after booking, or by Admin invitation? Does customer need approval?

## 5.3 Investor

-   Separate account type and investor form.
-   Optional Sponsor Code/SG ID.
-   Record investment and payment.
-   Verify payment before sponsor commission.
-   Investor login issuance and activation follow approved policy.
-   Never invent return rates, frequency or guarantees.
-   Investor payment, top-ups, self-selling commission and return rules
    require client decisions.

# 6. Projects and plot inventory

Only Admin or Super Admin can create/edit project and plot master data.

Project fields: name/code, location, status, description, approved
documents/media and pricing references.

Plot fields: - Project - Plot number (unique within project) -
Area/dimensions and unit - Base price - Approved additional charges
(EDC, PLC, registration or other configured charge) - Status - Status
history, actor, timestamp and reason

Statuses: Available, Reserved, Booked, Sold, Blocked, Cancelled.

Rules: - Associates may view permitted availability and select plots for
customer booking. - Associates cannot create/edit master plots or
official plot status. - Unavailable plots must not be bookable. -
Recheck availability at final confirmation. - Prevent two confirmed
bookings for one plot with transaction-safe backend/database logic. -
Audit every status change. - Expired reservations may be released
according to configured policy. - Reservation duration and who may
extend/release are **OPEN**.

# 7. Customer booking workflow

``` text
Authorised user selects/adds customer
    â†“
Select active project
    â†“
Load only Available plots
    â†“
Select plot
    â†“
Enter approved price, discount and charges
    â†“
Select Full Payment / EMI plan (if enabled)
    â†“
Reservation / booking request
    â†“
Record booking payment
    â†“
Verify payment and booking
    â”œâ”€ Verified + approved: confirm booking, update plot status, issue receipt
    â””â”€ Not verified: keep pending/request correction; do not mark sold
```

Checks: customer valid; project active; plot available; plot still
available at final confirmation; payment verified and booking approved.
Any failed condition blocks confirmation.

Booking links project, plot, customer, associate attribution,
price/discount/charges, payment plan, date/status, payment/receipt and
audit history. Never hard-code demo prices or plot sizes.

# 8. Payment management --- final client workflow

Every payment must be linked to the correct customer/associate, project,
plot/booking and collector.

## 8.1 Payment fields

Customer name/ID; Associate name/SG ID where applicable; Project; Plot;
Payment Type (Booking/EMI/PLC/EDC/Other); Amount; Date/time; Mode
(Cash/UPI/Bank Transfer/Cheque/Razorpay); UTR/reference; proof if
applicable; Payment Received By; status; verifier/approver metadata.

## 8.2 Office payment --- instant Admin approval

``` text
Admin searches Customer ID / Associate ID
â†’ selects correct profile and booking
â†’ enters amount, type, mode and transaction details
â†’ verifies:
   Cash: physically receive/count
   UPI/Bank: confirm credit in company account
   Cheque: wait for clearance
   Razorpay: verify gateway status/signature
â†’ if verified, Admin approves immediately
â†’ generate official receipt
â†’ print/PDF/share
â†’ update ledger, EMI, outstanding and reports
```

Verified office payment does **not** need separate Super Admin approval.
UTR alone is not proof of credit. Cheque is not approved until cleared.

## 8.3 Remote/manual payment

``` text
Customer/Associate submits details and proof
â†’ Pending Verification
â†’ Admin/authorised verifier checks bank evidence
â†’ Verified: Approve
â†’ Invalid: Reject with reason
â†’ Incomplete: Correction Required
â†’ approval triggers receipt + ledger + EMI + reports
```

## 8.4 Razorpay / online

-   Customer can pay booking amount or EMI through Customer Portal Pay
    Now if enabled.
-   Verify payment server-side using gateway signature/webhook.
-   Browser success alone must never mark payment paid.
-   Successfully captured and verified transactions may auto-approve if
    company setting/policy enables it.
-   Failed/Pending transactions excluded from approved collection and
    commission.
-   Store gateway order/payment IDs and verification/reconciliation
    outcome.
-   Webhook processing must be idempotent.
-   Investor gateway payments are **OPEN** in original SRS.

## 8.5 Payment statuses

  -----------------------------------------------------------------------
  Status                              Meaning
  ----------------------------------- -----------------------------------
  Pending Verification                Entered/submitted; verification
                                      incomplete

  Approved                            Verified and approved; official
                                      collection

  Rejected                            Verification failed; reason
                                      required

  Correction Required                 Details/proof need correction

  Failed                              Online transaction failed

  Refunded                            Refund completed and recorded

  Reversed / Adjusted                 Controlled adjustment record;
                                      original never silently deleted
  -----------------------------------------------------------------------

Only Approved payments count as official collection and eligible
commission basis.

## 8.6 Money receipt

Generate immediately after approval.

Fields: company name/logo; unique receipt number; customer name/ID;
associate name/ID if applicable; project/plot; amount in figures and
words; date/time; mode; reference; received by; authorised digital
signature if configured.

Options: Print, PDF download, WhatsApp share action, previous receipts,
reprint.

Rules: - One official receipt per approved payment. - Unique receipt
number. - Reprint retains original number. - No final receipt for
Pending/unverified payment. - Receipt generation must be idempotent.

## 8.7 Ledger and EMI updates

On approval update: - Customer payment ledger - Total paid - Outstanding
balance - Booking amount - EMI installment status - Payment history -
Monthly collection report - Applicable commission only when eligibility
is met

Partial payment must update paid portion and leave remaining balance
outstanding. Allocation rules must be confirmed if multiple installments
are possible.

## 8.8 Payment dashboard filters and summaries

Filters: Month/Year, custom date range, Project, Customer name/ID,
Associate name/SG ID, Payment Type, Payment Mode, Status, Payment
Received By.

Summaries: Total Approved Collection, Booking Collection, EMI
Collection, PLC/EDC Collection, Pending Verification Amount, Rejected
Payments, Total Outstanding, Project-wise Collection, Associate-wise
Collection.

Month/year changes must update summary and transaction list together.
Excel/PDF exports must respect permissions.

## 8.9 Payment permissions

**Admin:** enter office payments, verify, instantly approve verified
office payments, verify remote payments as authorised, issue receipts,
view operational customer payment history/reports. Cannot silently
edit/delete approved transactions.

**Super Admin:** global monitoring, approval authority,
correction/reversal authorisation, refund approval, global
collection/Admin-wise reports, settings and audit.

**Associate:** view permitted own/downline payment/booking information
and submit payment details where enabled; cannot approve/edit official
records.

**Customer:** view own payment/receipts and pay own dues if enabled.

## 8.10 Recommended payment navigation

-   Payment Overview
-   Record Payment
-   Pending Verification
-   Approved Payments
-   Receipts
-   Customer Ledger
-   EMI & Outstanding
-   Online Payments / Reconciliation
-   Refunds & Adjustments
-   Reports

Keep main screens simple for office users. Show customer/booking
context, amount/type/mode/reference, proof, verification checklist,
Approve/Reject/Correction and history. Keep gateway IDs/webhook
diagnostics in restricted technical detail view.

# 9. EMI tracking and plot recovery

Customer installment statuses: Upcoming, Due, Partially Paid, Paid,
Overdue.

Separate EMI health colour: - Green: on time - Orange: first consecutive
EMI missed - Yellow: second consecutive EMI missed - Red: three
consecutive EMIs missed

Daily job:

``` text
Find past-due installments not fully paid
â†’ count consecutive missed EMIs
â†’ set Green / Orange / Yellow / Red
â†’ notify customer + originating associate on each new miss
â†’ if Red, create Super Admin plot-release approval request
```

Red does not automatically release plot. Super Admin approves/rejects
with remark. If approved, plot returns to Available and refund is
processed under cancellation policy. If rejected, plot remains with
customer and tracking continues. Record approver/time/remark. Late
penalty applies only if enabled in Settings.

# 10. Cancellation and refund

Original SRS formula:

`Refund = Amount Paid âˆ’ Commission âˆ’ GST âˆ’ Government Fee`

-   Cancellation releases plot to Available after authorised
    cancellation.
-   Commission already paid is **not clawed back** on later cancellation
    (original client policy).
-   Record refund and preserve original booking/payment history.
-   Gateway refund is optional/open; manual bank transfer is default in
    original SRS.
-   Refund authority and supporting documents must be confirmed.
-   Never delete original payment; use controlled adjustment/refund
    records.

# 11. Commission rules

## 11.1 Commission rates from original client sheet

  Rank     Direct sales commission   Leadership commission
  ------ ------------------------- -----------------------
  PA                            4%                     ---
  SPA                           6%                   2.00%
  TM                            7%                   1.00%
  AGM                           8%                   1.00%
  BM                         8.50%                   0.50%
  RBM                        8.75%                   0.25%
  ZBM                           9%                   0.25%
  EBP        As per company policy                   0.25%
  CBP        As per company policy                   0.25%

All rates configurable in Settings, never hard-coded.

## 11.2 Commission base and eligibility

Developer illustration used a â‚¹20,00,000 plot price less â‚¹50,000
discount = â‚¹19,50,000 base. This is an example only. Confirm whether
PLC, EDC, GST, registration and other charges are included/excluded.

Only approved/verified qualifying sales count. Pending, failed and
unverified payments must not create payable commission. Store a complete
calculation breakdown: source booking, seller, each eligible upline,
rank, rate, base and amount. Do not count ranks below seller's rank.
Preserve commission history.

## 11.3 Leadership and missing ranks

Known example: PA direct = 4%; SPA above PA receives 2% leadership.
Higher ranks receive configured leadership rates where applicable.
Developer's illustration suggests inactive upline can be skipped, but
active definition and skip logic require sign-off.

**OPEN:** If a rank is missing (e.g.Â PA directly under TM), does TM
receive normal 1% leadership, the difference between TM and PA direct
rates, or another rule? Do not invent formula.

## 11.4 Incentive

Original client sheet: â‚¹3,000 per eligible plot if associate achieves
100% of individual six-month sales target. Configurable amount; only
verified eligible sales count.

**OPEN:** Define eligible plot/sale, target period,
cancellations/refunds and whether all eligible plots in the period
receive incentive after target completion.

## 11.5 Investor sponsor commission

Original SRS/client input: optional Sponsor Code on Investor Form;
sponsor receives 5% of total investment after company verifies receipt;
it flows through payout workflow.

**OPEN:** Future top-ups, sponsor rank eligibility, investor
self-selling property, multiple investments and return/commission
overlap.

# 12. Promotion and rank targets --- latest client clarification

> This section reflects later client-provided criteria and 3Ã—
> team-multiplication table. It differs from some earlier SRS sheet
> values. Use this as the current working baseline only after written
> client sign-off.

Rank ladder: `PA â†’ SPA â†’ TM â†’ AGM â†’ BM â†’ RBM â†’ ZBM â†’ EBP/EP â†’ CBP/CP`

## 12.1 PA â†’ SPA

-   Minimum 10 eligible property sales within 6 months.
-   Fully paid and verified sales.
-   Eligibility notification only; no automatic promotion.

## 12.2 SPA â†’ TM

-   Minimum 5 Active PAs.
-   Minimum 50 Eligible Property Sales.
-   Both conditions must be met.
-   Qualifying sales must be fully paid and verified.

## 12.3 Higher-rank 3Ã— active team structure

  -----------------------------------------------------------------------
  Promotion                           Required active downline
  ----------------------------------- -----------------------------------
  TM â†’ AGM                            3 Active SPAs + 15 Active PAs

  AGM â†’ BM                            3 Active TMs + 9 Active SPAs + 45
                                      Active PAs

  BM â†’ RBM                            3 Active AGMs + 9 Active TMs + 27
                                      Active SPAs + 135 Active PAs

  RBM â†’ ZBM                           3 Active BMs + 9 Active AGMs + 27
                                      Active TMs + 81 Active SPAs + 405
                                      Active PAs

  ZBM â†’ EBP/EP                        3 Active RBMs + 9 Active BMs + 27
                                      Active AGMs + 81 Active TMs + 243
                                      Active SPAs + 1,215 Active PAs

  EBP/EP â†’ CBP/CP                     3 Active ZBMs + 9 Active RBMs + 27
                                      Active BMs + 81 Active AGMs + 243
                                      Active TMs + 729 Active SPAs +
                                      3,645 Active PAs
  -----------------------------------------------------------------------

Later client instruction: TM upward team-based promotion uses active
downline structure; separate property-sales targets for these higher
ranks are not currently defined. Do not invent them.

## 12.4 Promotion engine

-   Track complete downline structure and unique associates; do not
    duplicate-count one associate.
-   Track active team by rank and qualifying sales where required.
-   Show Completed Target, Pending Target and Achievement Percentage.
-   On eligibility, notify Admin and Super Admin.
-   No automatic rank change.
-   Admin or Super Admin manually promotes/rejects/defers, subject to
    final authority policy.
-   Record previous rank, new rank, date, approver, reason and history.
-   Recalculate recruitment permissions after promotion.
-   Keep permanent SG ID, Referral ID, Sponsor ID, downline and history
    unchanged.

``` text
Calculate active team + qualifying sales
â†’ criteria complete?
   NO: show achieved/pending/% and keep current rank
   YES: notify Admin + Super Admin
        â†’ authorised manual decision
           APPROVE: update rank/permissions/history
           REJECT: retain rank + reason
           DEFER: retain rank + reason/review date
```

**OPEN definitions:** Active associate; direct reports vs total
downline; own vs downline sales; rolling vs fixed six months;
cancelled/refunded booking treatment; whether SPAâ†’TM 50 sales are own +
downline or downline-only; direct vs total downline interpretation of 3Ã—
structure; EBP/CBP annual criteria.

# 13. Payout system

Lifecycle: `Generated â†’ Verified â†’ Approved â†’ Payable â†’ Paid`

Statement must separate: - Direct sales commission - Leadership
commission - Individual target incentive - Investor sponsor commission -
Authorised adjustments/reversals

Requirements: - Associate-wise statement with source booking/transaction
history. - Notify relevant approver at review stages. - Only authorised
roles can verify, approve or mark paid. - Save payment reference, paid
date, paid-by user and proof if applicable. - No direct deletion of
payout history. - Associate sees own permitted payout details; upline
sees permitted downline summary only if configured. - Admin's global
payout visibility is restricted; exact operational fields require
sign-off. - Super Admin has global payout monitoring.

# 14. Investor management

-   Investor form with amount/details.
-   Optional Sponsor Code.
-   Payment entry and verification.
-   Investor login.
-   Dashboard with verified amount and returns only under approved
    policy.
-   Explore properties.
-   Booking/selling only if Super Admin grants access.
-   Super Admin sees investor list and investments.
-   Sponsor 5% commission only after verified payment.

**OPEN:** Return formula, payout frequency, investment terms, payment
mode, investor cancellation/refund, gateway payment and sponsor
commission on top-ups. No developer-created financial promises.

# 15. Dashboards and navigation

## Shared top bar

Sidebar toggle; global search (customers, plots, bookings, receipts,
payments); New Booking only if permitted; notification bell/unread
count; Communication only if enabled; profile/change password/logout;
dashboard date selector.

## Super Admin dashboard

Global projects/plot status; customers/investors/associates by rank;
pending registrations/payments; bookings/revenue; team performance;
commission/payout; promotion alerts; global activity/audit.

## Admin dashboard

Pending registrations; new enquiries; today's appointments/follow-ups;
projects/plots; booking requests; payment verification/receipt tasks;
office records/activity; promotion requests if authorised. Do not
automatically show Super Admin-only analytics.

## Associate dashboard

Own rank/SG ID/sponsor; direct juniors and permitted team size; own
customers/bookings/sales; promotion progress; own commission/payout;
permitted downline; onboarding progress and next action.

## Customer dashboard

Own plots/bookings; next EMI due; EMI status; last receipt; Pay Now; own
payment/receipt history and notifications.

## Investor dashboard

Own investment status/verified amount; returns only after approved
policy; Explore Properties; booking only if enabled.

# 16. Reports

Required categories: sales, collection, outstanding, inventory, payout,
team performance and accounts. Reports must respect role permissions.
Relevant filters: project, customer, associate/rank, date and status.
Excel/PDF export where permitted. Super Admin global; Admin operational
only; associates own/permitted team; Customer/Investor own records only.

# 17. Notifications

In-app alerts: - New associate registration â†’ Admin + Super Admin. -
Registration approved/rejected â†’ applicant + creator. - Invitation â†’
applicant/creator. - New customer/investor â†’ creator and Admin as
configured. - Booking submitted â†’ Admin/authorised verifier. - Payment
verified/approved â†’ customer, associate and office user. - EMI missed â†’
customer + originating associate. - Red EMI â†’ Super Admin approval
request. - Promotion eligibility â†’ Admin + Super Admin. - Promotion
decision â†’ associate. - Payout status â†’ associate/approver. - Investor
payment verification â†’ approver and sponsor as configured.

Notification bell: unread count, mark read/all read, click through to
authorised record. Original scope includes in-app notifications.
Automated SMS/WhatsApp is excluded unless separately approved.

# 18. Roles, security and audit

## Permission model

Support View/Add/Edit/Delete, Approve/Reject where applicable, and data
scopes: own, permitted downline, office operational, global. Current
role model is Super Admin, Admin, Associate ranks, Customer and
Investor. Do not reintroduce separate Management/Accounts/Sales Admin
logins unless client approves.

## Security

-   Check every API request server-side for role, permission, account
    state and data scope.
-   Frontend hiding is not security.
-   Database RLS/policies prevent cross-customer and cross-associate
    leakage.
-   Customer/Investor only own data.
-   Associate own/permitted downline data.
-   Admin restricted from Super Admin-only analytics.
-   No self-approval of own registration/payment/promotion.
-   Deactivation blocks login but retains historical data.

## Authentication baseline from SRS

-   One login page: User ID + Password; role-based dashboard.
-   Secure password hashes; never plain text.
-   Force password change on first login/reset.
-   Minimum 8 characters with letters and numbers (proposed).
-   Temporary lock after 5 failed attempts (configurable).
-   Configurable inactivity timeout; SRS proposes 30 minutes.
-   Logout available.
-   Super Admin resets password and deactivates/reactivates users.
-   Audit login, logout, failed login and create/edit/delete/approve
    actions.

## Audit events

User/role/permission changes; associate creation/approval/invitation;
customer/investor creation and attribution; project/plot changes;
booking/reservation/cancellation; payment
verification/approval/rejection/correction/reversal/refund; receipt;
EMI/Red decision; commission; payout; promotion; settings.

Store actor, action, record, timestamp, old/new values where
appropriate, reason and request reference.

## Data integrity

Unique SG ID; duplicate checks for mobile and UTR/reference; single-use
invitation; no double booking; no duplicate payment/receipt; idempotent
gateway webhook; no silent attribution overwrite; no deletion of
financial history.

# 19. UI/UX direction

Original SRS theme: **Emerald Luxury**. - Deep emerald/forest green,
warm gold accents, neutral/cream backgrounds. - Premium, clean
real-estate look. - Responsive web; customer portal mobile-friendly. -
Clear tables/status labels. - Simple office screens for non-technical
staff. - Hide unnecessary technical jargon from normal users. - Show
advanced gateway diagnostics only in restricted technical/audit
detail. - Real project data, not hard-coded sample numbers. - Charts,
totals and progress bars must be calculated from database records.

# 20. Technical architecture --- SRS proposal, verify actual implementation

Original SRS proposes: - Next.js + React + TypeScript + Tailwind
frontend. - Next.js API routes under `/api/v1/*`. - Supabase PostgreSQL
with RLS. - Supabase Auth/JWT. - Private Supabase Storage with signed
URLs. - Server-side PDF generation. - `pg_cron` / scheduled functions. -
Razorpay Orders API, Checkout and verified webhooks. - Git repository
and automated tests.

This is a proposed stack, not proof of the delivered implementation. A
new developer must inspect repository, database, deployment and API docs
before assuming the stack.

## Conceptual database entities

User/AuthIdentity; Role; Permission; RolePermission; AssociateProfile;
Sponsor/Upline relationship; PromotionHistory; InvitationToken;
CustomerProfile; InvestorProfile; Project; Plot; PlotStatusHistory;
Booking; Reservation; BookingPriceBreakdown; Payment;
PaymentVerification/Approval; Receipt; CustomerLedger; EMIPlan;
EMIInstallment; Cancellation; Refund; Adjustment; CommissionRule;
CommissionEntry; Payout; PayoutLine; PayoutHistory; PromotionTarget;
PromotionCalculation; PromotionDecision; Notification; Document/KYC
reference; AuditLog; SystemSetting.

Use foreign keys and transaction boundaries for booking/payment
integrity.

## API documentation

Handover should include Swagger/OpenAPI for auth, users, roles,
projects, plots, customers, investors, associate
onboarding/approvals/hierarchy, bookings, payments, receipts, ledger,
EMI, commission, payout, promotion, reports, notifications, settings and
audit.

# 21. Non-functional requirements

-   Server-side role security on every module/API.
-   Secure KYC/customer document storage.
-   Complete financial audit trail.
-   Responsive web; customer mobile browser support.
-   SRS proposes normal operations under 3 seconds on normal 4G.
-   Configurable rank/commission/target/payment rules.
-   Daily/offsite backup and tested restore.
-   No secrets in source control.
-   Clear user-facing errors; no leakage of internal secrets.

# 22. Hosting, backup, handover and ownership

Original quotation/agreement estimates (not guaranteed current
prices): - Supabase Pro approx. â‚¹2,200/month. - Vercel Pro approx.
â‚¹1,760/month. - Option B estimate approx. â‚¹3,960/month. - DigitalOcean
alternative approx. â‚¹1,056/month; Option C with Supabase Pro approx.
â‚¹3,256/month. - Razorpay estimate 2% + GST; some card types may be
higher. - Hosting/database/gateway costs are paid by client separately.

Original SRS backup proposal: - Daily production DB backup, 7-day
retention. - Nightly encrypted offsite DB dump: 7 daily, 4 weekly, 6
monthly. - Weekly offsite sync for KYC files and receipt PDFs. - Monthly
restore test into separate project.

Agreement/quotation handover: - Full frontend/backend source via Git
repository or archive. - Full database structure and data in
client-owned database account. - Setup guide, environment/configuration
docs, module overview and Swagger API docs. - Super Admin access to
application, hosting, database and gateway. - After full development
payment, software/source code belongs to client; client data always
belongs to client. - Never put live passwords, API keys or secrets in
this README/repository.

# 23. Commercial scope reference

Original quotation/agreement: - One-time development charge: â‚¹85,000. -
First 3 months after delivery: bug fixes/support/reasonable enhancements
free under agreement. - From month 4: â‚¹5,000/month maintenance; 15 days'
written notice to stop. - Third-party hosting/database/gateway charges
are separate. - Automated SMS/WhatsApp sending, native Android/iOS apps
and data migration excluded unless separately approved. - Agreement says
45 **working** days from 12 October 2026, delivery date 30 December
2026. Quotation says 45 days. For contractual interpretation, signed
agreement and written amendments take precedence.

# 24. Open decisions --- must be signed off

Do not silently assume any of these:

1.  Minimum qualifying payment amount for personal-plot associate
    joining.
2.  What qualifies as first customer for customer-reference onboarding:
    enquiry, booking or fully paid booking.
3.  Who can verify UTR/payment.
4.  Exact financial fields Admin can see (amount, revenue, commissions,
    payouts, earnings, investor returns).
5.  Can Admin create another Admin, or Super Admin only?
6.  Can Admin create associate without sponsor?
7.  Customer/Investor account approval and activation.
8.  Magic-link expiry, resend and revocation.
9.  Customer login invitation/password timing.
10. Definition of Active Associate.
11. Promotion count: direct reports or total downline.
12. Own bookings vs downline bookings in promotion.
13. Rolling vs fixed six-month period.
14. Treatment of cancelled/refunded bookings in targets.
15. Exact SPAâ†’TM 50-sale attribution.
16. Whether higher ranks require sales targets in addition to 3Ã—
    structure.
17. Missing-rank leadership commission formula.
18. EBP/CBP direct commission rates.
19. Eligible plot/sale definition and incentive calculation period.
20. Investor sponsor commission on top-ups and sponsor rank eligibility.
21. Commission for investor who sells property.
22. Commission base and treatment of PLC/EDC/GST/registration.
23. Active/inactive upline skip logic.
24. Reservation duration and extension/release authority.
25. Payment correction/reversal/refund approval matrix.
26. Investor return formula, frequency and terms.
27. Investor payment mode and gateway use.
28. Gateway refund vs manual refund.
29. Who bears gateway charges.
30. Investor booking/selling permissions.
31. Communication scope beyond in-app notifications.
32. Hosting option/domain.
33. Expected user count/peak usage.
34. Data migration.
35. KYC documents and retention/access policy.
36. Actual delivered stack, repository, database, deployment and backup
    configuration.

# 25. Developer acceptance checklist

-   [ ] Super Admin has global access.
-   [ ] Admin handles office operations but cannot access restricted
    global analytics.
-   [ ] Admin approval alone activates registration; Super Admin
    approval alone also activates it.
-   [ ] Concurrent approval accepts only first valid decision.
-   [ ] PA cannot create associates.
-   [ ] SPA creates PA; higher recruitment follows matrix.
-   [ ] Activated associates can add customers and investors.
-   [ ] Personal-plot route requires payment verification and no
    first-customer requirement.
-   [ ] Customer-reference route remains limited until first customer is
    added.
-   [ ] SG ID and associate Referral ID are same and permanent.
-   [ ] Magic link is single-use, expiring and user-bound.
-   [ ] Only Admin/Super Admin maintain project/plot master.
-   [ ] Unavailable plots cannot be booked.
-   [ ] Double booking is prevented.
-   [ ] Verified office payment can be approved immediately by Admin.
-   [ ] Remote payment requires verification.
-   [ ] Razorpay uses server-side signature/webhook verification.
-   [ ] Pending/failed payment excluded from approved collection and
    commission.
-   [ ] Approval generates one receipt and updates ledger/EMI/reports.
-   [ ] Reprint keeps original receipt number.
-   [ ] Partial payment updates outstanding correctly.
-   [ ] EMI colours and Red approval work; no automatic plot release.
-   [ ] Cancellation/refund follows approved formula and preserves
    history.
-   [ ] Commission breakdown follows signed policy.
-   [ ] Payout lifecycle follows Generated â†’ Verified â†’ Approved â†’
    Payable â†’ Paid.
-   [ ] Promotion creates eligibility alert, not automatic promotion.
-   [ ] Manual promotion retains SG
    ID/referral/sponsor/downline/history.
-   [ ] Customer and Investor data isolation passes.
-   [ ] Associate sees only own/permitted downline data.
-   [ ] Audit trail captures sensitive actions.
-   [ ] Reports/export respect role permissions.
-   [ ] Backup restore is demonstrated.

## Definition of done

A page existing is not proof a feature is complete. A feature is done
only when UI, API, database, backend permission, validation, error
handling, connected module updates, notifications/audit,
positive/negative tests and evidence are all verified.

# 26. Change management

-   Use this README, signed SRS and signed agreement as baseline
    references.
-   Any change to hierarchy, approval, joining, payment, commission,
    promotion or visibility must be written and approved by client.
-   If unclear, developer raises a question and marks it blocked; no
    silent assumptions.
-   Decision log must contain date, decision owner, exact rule, affected
    modules and test cases.
-   Keep this README version-controlled and update version/change log.

  -----------------------------------------------------------------------
  Version                 Date                    Change
  ----------------------- ----------------------- -----------------------
  1.0                     29 Nov 2026             Consolidated SRS v1.2,
                                                  later client workflow
                                                  clarifications, payment
                                                  policy and latest
                                                  promotion rules

  -----------------------------------------------------------------------

# 27. Source documents used

1.  `Signature_SRS_v1.2_Final.pdf` --- 30 September 2026; 19 modules,
    122 requirements, rank/commission sheet, permission matrix,
    workflows, proposed system design and open items.
2.  `Signature_Developers_Developer_Workflow_Specification.docx` --- 11
    November 2026; hierarchy, recruitment matrix, permanent ID, two
    joining routes, either-authority approval, access gates, booking and
    promotion workflow.
3.  `Signature_Agreement (2).pdf` --- scope, delivery, testing,
    maintenance, hosting, handover and ownership.
4.  `Signature_Quotation (2).pdf` --- commercial charges and
    included/excluded scope.
5.  Client-provided Final Payment Management & Approval Workflow.
6.  Client-provided Rank Promotion Criteria and 3Ã— Team Multiplication
    details/images.
7.  Client-provided commission calculation illustration. It is
    illustrative until missing-rank policy is signed off.

------------------------------------------------------------------------

## Final instruction to every developer

Read this README and source documents before estimating or changing the
system. First inspect the existing repository, database, API
documentation and deployed application. Map every feature as
**Implemented & Verified / Partial / Missing / Different / Blocked by
Client Decision**.

Do not rewrite a working system blindly. Do not assume the SRS's
proposed technology stack is the actual stack until inspected. Do not
invent legal, financial, investor-return, commission or promotion rules.
Obtain written client approval for every OPEN item before enabling it in
production.

**Goal:** a secure, auditable, role-based real-estate CRM with
consistent data across projects, plots, customers, bookings, payments,
receipts, EMI, commissions, payouts and promotions.
