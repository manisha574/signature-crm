# Stage 1 backend — manual API runbook (Postman)

Only these endpoints exist today (verified against `app/api/v1/**` and `next build`):

| Method | Path                             | Auth   | Purpose                                    |
| ------ | -------------------------------- | ------ | ------------------------------------------ |
| GET    | `/`                              | none   | default Next.js page (not a CRM screen)    |
| POST   | `/api/v1/auth/login`             | none   | email + password -> cookie session         |
| GET    | `/api/v1/auth/session`           | cookie | reads session (`getSession`, not verified) |
| POST   | `/api/v1/auth/logout`            | cookie | clears session                             |
| PATCH  | `/api/v1/auth/password`          | cookie | change own password (min 8 chars)          |
| POST   | `/api/v1/auth/password-recovery` | none   | sends reset mail, always 200               |
| GET    | `/api/v1/me`                     | cookie | trusted account + effective permissions    |
| GET    | `/api/v1/permissions`            | cookie | page/API permission registry               |

All responses use: `{ success, data, error, meta }`.

## Setup

1. `npm run dev` (defaults to `http://localhost:3000`).
2. Ensure `.env.local` has Supabase URL/keys and bootstrap credentials.
3. `npm run bootstrap:super-admin` once (creates the Auth user + `accounts` row).
4. Import into Postman:
   - `docs/postman/Signature-CRM-Stage1.postman_collection.json`
   - `docs/postman/Signature-CRM-Local.postman_environment.json`
5. Select the environment, set `email` / `password` to the bootstrap Super Admin.
6. Keep Postman's cookie jar ON. Auth is cookie-based — there is no bearer token.

## Run order (Folder Runner)

1. **00 Health**
2. **01 Auth happy path** — login stores cookie, session/me/permissions succeed.
3. **02 Auth negative** — logout clears cookie; `/me` and `/session` then return 401; bad login 401; missing body 400.
4. **03 Password** — re-login, short password 400, valid change 200 (this rotates `env.password`), recovery 200 for known + unknown email.
5. **04 Rate limiting** — select only request 15 and run **6 iterations**. Attempts 1–5 return 401, attempt 6 returns 429.

## Gotchas

- The rate limiter is an in-memory `Map`, keyed by the **first `X-Forwarded-For`** value, and it counts **successful logins too**. Every request in the collection sets a distinct IP so one folder cannot exhaust another's bucket. Without the header all local calls share the `unknown` bucket and you will hit 429 after 5 logins/minute.
- Cookies are scoped to the host. Do not mix `localhost` and `127.0.0.1`.
- `PATCH /auth/password` changes the real password. Request 12 rewrites `env.password`, so later logins keep working.
- Password recovery has no `redirectTo` and there is no reset page; Supabase sends its default recovery mail and the flow cannot be completed in-app yet.
