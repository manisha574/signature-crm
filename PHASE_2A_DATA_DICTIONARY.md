# Phase 2A Data Dictionary

All tables below are implemented in `supabase/migrations/202612050012_phase2a_financial_foundation.sql`. New financial tables are RLS-enabled and have service-role grants only.

| Table | Important columns | Purpose |
|---|---|---|
| `financial_configurations` | `version` unique; effective dates; status; JSON configuration; creator/activator | Versioned rates/settings without overwriting history |
| `financial_transactions` | type/status; `amount_paise bigint`; INR currency; source reference; related IDs; creator | Common financial reference and correction foundation |
| `financial_idempotency_keys` | scope; key; request hash; transaction reference | Retry and duplicate protection |
| `commission_calculations` | booking; base paise; config/formula versions; hierarchy snapshot; status | Historical calculation header for Phase 2B |
| `commission_entitlements` | beneficiary; rank snapshot; type; rate bps; amount paise; status | Historical direct/leadership entitlement rows |

Nullable foreign keys represent optional relationships. Amounts are non-negative. Completed history is protected by restrictive foreign keys and append-oriented application behavior. No payment, payout, refund or investor workflow table is added in this phase.
