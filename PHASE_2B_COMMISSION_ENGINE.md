# Phase 2B Commission Calculation Engine

## Implemented scope

- Final agreed booking price stored as integer paise.
- Server-side direct seller attribution from `customer_bookings.associate_account_id`.
- Active configuration and rate lookup.
- Full active sponsorship-chain traversal.
- Separate direct and leadership entitlements.
- Direct seller, beneficiary rank, SG ID, hierarchy, price, rate, formula, configuration, booking, and actor snapshots.
- Database uniqueness prevents repeated calculation for the same booking, formula version, and configuration version.
- EBP and CBP direct commission generation is blocked when the rate is null.
- Inactive/suspended/disabled upline entitlements are stored as `ON_HOLD`.
- Missing leadership rates are stored as `RETAINED_BY_COMPANY`.
- Audit event after successful calculation.

## Calculation endpoint

```http
POST /api/v1/financial/commissions/calculations
```

Only an authenticated Super Admin may generate a calculation in this increment. The booking must be approved, payment verified, and have a positive final agreed price.

## Formula

Amounts use paise and rates use basis points conceptually. Following the supplied PDF, the commissionable base is the verified eligible payment received. The final agreed selling price remains preserved as a historical booking snapshot. The PostgreSQL function calculates:

```text
direct amount = verified eligible payment × direct percentage / 100
leadership amount = verified eligible payment × upline leadership percentage / 100
```

The source configuration is retained, so later rate changes do not alter historical records.

## Explicit non-goals

- No payout processing.
- No statement generation.
- No payment verification workflow.
- No inactive-upline policy invention.
- No frontend changes.
