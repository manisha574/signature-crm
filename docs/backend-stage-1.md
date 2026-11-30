# Stage 1 backend

The backend uses Supabase Auth for authentication and PostgreSQL for application identity. `accounts` is authoritative for account type, office role, associate rank, and account status. Supabase Auth user existence alone never grants application access.

## Configuration

Copy `.env.example` to a server-only environment file and supply the Supabase URL, anon key, and service-role key. The service-role key is used only by the bootstrap script and must never be exposed to browser code.

Apply `supabase/migrations/202611300001_stage1_identity.sql` with the Supabase CLI.

## Bootstrap

Set `BOOTSTRAP_SUPER_ADMIN_EMAIL`, `BOOTSTRAP_SUPER_ADMIN_PASSWORD`, and optionally `BOOTSTRAP_SUPER_ADMIN_NAME`, then run `npm run bootstrap:super-admin` in a trusted environment. The operation is retry-safe: it reuses the matching Auth user and upserts one application account. It is not an API route.

## Permissions

The source of truth is `src/config/authorization/authorization.ts`. Add a stable key to `PERMISSIONS`, register the API operation in `API_PERMISSION_REGISTRY`, and add that key to the role configuration. For example, adding `commissions.view` to PA changes authorization after deployment without a migration or route rewrite. Run `npm test` and deploy the backend configuration.

## API contract

`GET /api/v1/me` returns the trusted current account and effective permissions. `GET /api/v1/permissions` returns the read-only page/API registry for an authenticated caller. `GET /api/v1/auth/session` verifies the server session. `POST /api/v1/auth/logout` signs out. Responses use `{ success, data, error, meta }`.

The frontend may use permissions to improve presentation, but every protected operation must call the backend authorization service. Browser-supplied user IDs, roles, ranks, account types, and permissions are not trusted.

## Open decisions

Login identifier, invitation expiry/resend policy, customer account issuance, qualifying joining thresholds, and detailed financial visibility remain business decisions recorded in the project requirements. The current auth abstraction keeps the identifier changeable and does not invent those rules.
