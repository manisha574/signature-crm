# Signature CRM Project Setup

## Overview

Signature CRM is a Next.js 16.4.6 App Router application using TypeScript, React 19, Supabase Auth/Postgres, Supabase SSR cookies, Zod, and Vitest. API handlers are under `app/api/v1`, authorization and Supabase clients are under `src/lib`, and committed SQL migrations under `supabase/migrations` are the schema source of truth.

The checkout has no committed Supabase `config.toml`, local Supabase/Docker setup, seed files, CI workflow, deployment configuration, or Playwright setup.

## Prerequisites and install

The repository does not declare an exact Node.js `engines` range. Use a current Node.js version compatible with Next.js 16.4.6 and npm with the committed lockfile.

```powershell
git clone <repository-url>
cd signature-crm
npm ci
Copy-Item .env.example .env.local
# Fill .env.local with development Supabase values.
npm run dev
```

Verified package scripts:

```text
npm run dev
npm run build
npm run start
npm run lint
npm run typecheck
npm test
npm run test:watch
npm run bootstrap:super-admin
```

## Environment variables

Use [.env.example](./.env.example) as the name template. Never copy values from `.env.local` into documentation or source control.

| Variable | Required | Use |
|---|---:|---|
| `NEXT_PUBLIC_SUPABASE_URL` | yes | Supabase URL for the SSR/browser-safe client |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | yes | Publishable Supabase key for the SSR/browser-safe client |
| `SUPABASE_URL` | yes | Server-side Supabase admin client URL |
| `SUPABASE_SECRET_KEY` | yes | Server-only admin/service key; never expose to browsers |
| `SUPABASE_PUBLISHABLE_KEY` | template only | Present in the example but not read by current source |
| `SUPABASE_JWKS_URL` | template only | Present in the example but not read by current source |
| `BOOTSTRAP_SUPER_ADMIN_EMAIL` | bootstrap only | Development Super Admin email |
| `BOOTSTRAP_SUPER_ADMIN_PASSWORD` | bootstrap only | Development Super Admin password |
| `BOOTSTRAP_SUPER_ADMIN_NAME` | optional | Bootstrap display name |
| `INVITATION_EXPIRY_HOURS` | optional | Resend invitation expiry in hours; defaults to 24 |
| `MINIMUM_ASSOCIATE_BOOKING_AMOUNT` | optional | Verified booking amount required to unlock an Associate; defaults to 11000 |

Obtain Supabase values from the project settings. Use a development project and keep secret values server-side.

## Database setup

Apply the files in [supabase/migrations](./supabase/migrations) in filename order:

```text
202611300001_stage1_identity.sql
202611300002_stage1_grants.sql
202611300003_stage1_onboarding.sql
202611300004_rate_limits.sql
202611300005_usernames.sql
202611300006_username_format.sql
202611300007_sponsorship_relationships.sql
202611300008_associate_joining_workflows.sql
202611300009_attribution_and_invitation_controls.sql
202612040010_phase1_security_hardening.sql
202612040011_in_office_associate_registrations.sql
202612070012_joining_links_and_pending_access.sql
202612090013_reconcile_approved_associates.sql
```

The repository has no Supabase CLI dependency, `config.toml`, migration npm script, seed file, or verified local/remote migration command. Therefore commands such as `supabase start`, `supabase db reset`, `supabase migration list`, `supabase link`, and `supabase db push` are not documented as repository-supported commands. Use the team's approved Supabase migration process and review the committed SQL before applying it. Do not replace committed migrations with undocumented production dashboard edits.

Migrations `202611300006` and `202611300008` contain destructive or data-changing operations: a username constraint replacement/backfill and joining-method constraint replacement plus new tables. Review those carefully. No seed workflow exists. Bootstrap after the identity/onboarding migrations:

```powershell
npm run bootstrap:super-admin
```

## Verification

```powershell
npm run typecheck
npm run lint
npm test
npm run build
```

Only unit-level Vitest tests are configured. There are no integration or E2E scripts.

## Troubleshooting

- Missing environment variable: check `.env.local` names and restart Next.js.
- Missing `public.accounts`: apply migrations `202611300001` and `202611300002`.
- Permission denied on `accounts`: verify grants and use the server-only secret key for bootstrap/admin operations.
- Missing registrations/relationships/bookings tables: apply migrations through `202611300008` in order.
- `403`: inspect the account status, role/rank, and permission mapping.

## Quick-start checklist

- [ ] `npm ci`
- [ ] Create `.env.local` from [.env.example](./.env.example)
- [ ] Apply all ten migrations in order
- [ ] Run `npm run bootstrap:super-admin`
- [ ] Run `npm run dev`
- [ ] Run typecheck, lint, tests, and build
- [ ] Use [API_DOCS_1.md](./API_DOCS_1.md) for integration

For the current Associate SOP, configure `MINIMUM_ASSOCIATE_BOOKING_AMOUNT` in `.env.local`. The frontend must use the filtered permissions from `/api/v1/me` or `/api/v1/permissions` and handle `403 RESTRICTED_ACCESS` by directing the Associate to the payment/booking flow.

## Missing setup information

The exact Node.js support range, Supabase CLI/CI migration workflow, local database setup, seed data, deployment target, and test-account provisioning are not defined in the repository.
