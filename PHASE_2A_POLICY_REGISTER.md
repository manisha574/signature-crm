# Phase 2A Policy Register

## Confirmed rules

- Commission base is the final agreed plot selling price, inclusive of charges and taxes.
- Direct and all-upline leadership commissions are separate entitlements.
- Historical calculations must snapshot booking, seller, hierarchy, rank, rate, base, formula and actor.
- INR values use integer paise in new financial tables; client serialization is decimal text.
- Financial corrections use reversal/adjustment records; completed rows are not deleted.

## Technical decisions and recommendations

- New financial tables are service-role-only through RLS; server authorization remains mandatory.
- Unique source references and scoped idempotency keys protect retries.
- **Recommendation pending approval:** round to the nearest paise using a single centrally implemented policy. The company-approved rounding mode is not yet confirmed.

## Unresolved business decisions

| ID | Decision | Why it matters | Module | Can proceed safely? | Owner |
|---|---|---|---|---|---|
| P2A-01 | Commission trigger and payable point | Controls entitlement timing | 2B/2C | Foundation yes; generation no | Finance/Product |
| P2A-02 | EBP and CBP direct rates | Prevents invented payouts | 2B | Yes, with null rates | Finance |
| P2A-03 | Inactive/skipped uplines and hierarchy freeze event | Defines beneficiaries | 2B | Foundation yes | Finance/Product |
| P2A-04 | Verification, approval and payout roles | Controls segregation of duties | 2C/2E | Foundation yes | Company policy |
| P2A-05 | Rounding, partial payouts, refunds and cancellation treatment | Affects money outcomes | 2B/2E/2F | Foundation yes | Finance |
| P2A-06 | Investor top-ups, gross/net base and sponsor changes | Affects investor commission | 2F | Yes | Finance/Product |
| P2A-07 | Downline and office-wide financial visibility | Defines RLS/server scopes | 2C/2G | Restrictive default | Company policy |
| P2A-08 | CRM financial tracking vs accounting system of record | Defines reconciliation boundary | 2G | Foundation yes | Finance |

The complete unresolved list from the Phase 2A brief remains open; no later workflow is enabled by this migration.
