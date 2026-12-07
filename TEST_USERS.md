# Phase 2B Test Users

> **Development only:** These accounts are seeded for local/dev database testing. Do not use these credentials in staging or production, and do not reuse the passwords elsewhere.

## Associate hierarchy

```text
AGM SG000008
└── TM SG000009
    └── SPA SG000010
        └── PA SG000011
```

## Login credentials

| Rank | SG ID | Email | Password | Account status |
|---|---|---|---|---|
| AGM | `SG000008` | `phase2b.agm.test@example.test` | `Phase2B-AGM-Test!2026` | `ACTIVE` |
| TM | `SG000009` | `phase2b.tm.test@example.test` | `Phase2B-TM-Test!2026` | `ACTIVE` |
| SPA | `SG000010` | `phase2b.spa.test@example.test` | `Phase2B-SPA-Test!2026` | `ACTIVE` |
| PA | `SG000011` | `phase2b.pa.test@example.test` | `Phase2B-PA-Test!2026` | `ACTIVE` |

## API login body

```json
{
  "identifier": "phase2b.pa.test@example.test",
  "password": "Phase2B-PA-Test!2026"
}
```

Endpoint:

```http
POST http://localhost:3000/api/v1/auth/login
```

Use the returned session cookies for subsequent requests.

## Seed script

The users and relationships are created by:

```text
scripts/seed-phase2b-associate-hierarchy.ts
```

Run only against the configured development database with:

```powershell
$env:PHASE2B_HIERARCHY_SEED_CONFIRM="YES"
npx tsx scripts/seed-phase2b-associate-hierarchy.ts
```
