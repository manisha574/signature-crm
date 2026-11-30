# Signature CRM --- Technology Stack & Agent Engineering Rules

**Project:** Signature Developers / Eco Vista CRM\
**Document:** `TechStack.md`\
**Purpose:** Shared technical baseline for every coding agent and
developer working on this repository.

------------------------------------------------------------------------

## 1. Project objective

Build Signature as a secure, responsive, role-aware real-estate CRM
using a **Next.js modular monolith** and **Supabase**.

The system must support:

-   Office users: Super Admin, Admin, In-Office Associate.
-   Field associates: PA, SPA, TM, AGM, BM, RBM, ZBM, EBP, CBP.
-   Customers and Investors.
-   Configurable permissions and role-aware navigation.
-   Associate sponsorship/referral hierarchy with controlled downline
    visibility.
-   Secure invitations, password setup, authentication and audit
    history.

The master `README.md` and `Phase_1_Plan.md` are the business and
functional sources of truth. This file defines the technical
conventions. If they conflict, do not silently choose: document the
conflict and ask for clarification.

## 2. Technology stack

  -----------------------------------------------------------------------
  Layer                   Technology              Usage
  ----------------------- ----------------------- -----------------------
  Full-stack framework    Next.js (App Router)    Frontend pages,
                                                  layouts, server
                                                  components, route
                                                  handlers

  Language                TypeScript              Strict typing across
                                                  frontend and backend

  UI                      React                   Component-based
                                                  interface

  Styling                 Tailwind CSS            Responsive styling and
                                                  design tokens

  UI primitives           shadcn/ui + Radix UI    Accessible reusable
                                                  components

  Forms                   React Hook Form + Zod   Form state and
                                                  client/server input
                                                  schemas

  Database                Supabase PostgreSQL     Primary relational
                                                  database

  Authentication          Supabase Auth           Identity, password
                                                  authentication,
                                                  sessions and JWT

  Authorization           Application RBAC +      Server-side permissions
                          PostgreSQL RLS          and database-level data
                                                  isolation

  Database access         Supabase JS client;     Normal data access and
                          SQL/RPC for             secure database
                          transactional           functions
                          operations              

  ORM                     Prisma only if a        Optional; do not add by
                          concrete need is        default
                          demonstrated            

  Schema migrations       Supabase CLI migrations Single source of truth
                          (version-controlled     for database changes
                          SQL)                    

  File storage            Supabase Storage / AWS S3       Private uploads; use
                                                  signed URLs and access
                                                  policies

  Validation              Zod                     Validate all untrusted
                                                  input at API boundaries

  Testing                 Vitest, React Testing   Unit, component and
                          Library, Playwright     end-to-end tests

  API testing             Postman or Bruno        Manual API verification
                                                  and shared collections

  Code quality            ESLint + Prettier       Linting and formatting

  Version control         Git + GitHub            Branching, pull
                                                  requests and code
                                                  review

  CI                      GitHub Actions          Lint, typecheck, tests
                                                  and build checks

  Error monitoring        Sentry (when            Runtime error
                          configured)             visibility

  Hosting                 Vercel for Next.js;     Initial deployment
                          Supabase managed        target
                          services                
  -----------------------------------------------------------------------

Use compatible stable versions selected at project setup and commit the
lockfile. Do not upgrade major versions casually during a feature task.

## 3. Architecture principles

### 3.1 Modular monolith

Keep one Next.js application and one PostgreSQL database initially.
Organize code by business domain. Do not introduce microservices,
Kubernetes, Kafka, Redis or another database unless profiling or a
documented requirement proves the need.

### 3.2 Clear responsibility boundaries

-   **Pages and layouts:** compose screens and navigation; do not
    contain business rules.
-   **Components:** reusable presentation and interaction.
-   **Route handlers:** HTTP boundary; authenticate, validate,
    authorize, call a service and return a safe response.
-   **Services:** business rules and orchestration.
-   **Repositories/data-access functions:** database queries and
    persistence.
-   **Schemas:** Zod validation shared where appropriate.
-   **Database:** constraints, foreign keys, indexes, transactions, RLS
    and carefully scoped SQL functions.

Avoid putting all logic in route handlers or React components.

### 3.3 Suggested source structure

``` text
src/
  app/
    (public)/
      login/
      invite/
      forgot-password/
      reset-password/
    (dashboard)/
      super-admin/
      admin/
      in-office-associate/
      associate/
      customer/
      investor/
    api/
      v1/
        auth/
        users/
        permissions/
        associates/
        associate-registrations/
        invitations/
        customers/
        investors/
  components/
    ui/
    layout/
    navigation/
    forms/
    feedback/
  modules/
    auth/
    users/
    permissions/
    associates/
    associate-network/
    registrations/
    invitations/
    customers/
    investors/
    audit/
  lib/
    supabase/
    auth/
    authorization/
    validation/
    errors/
    logger/
  server/
    services/
    repositories/
    policies/
    audit/
  config/
  types/
supabase/
  migrations/
  seed.sql
tests/
  unit/
  integration/
  e2e/
docs/
```

Adapt this structure to the repository if it already has a sound
convention. Do not duplicate existing infrastructure merely to match
this example.

## 4. Supabase and database rules

1.  Supabase PostgreSQL is the source of truth for persistent business
    data.
2.  Use Supabase Auth for authentication. Do not build a parallel
    password store or custom authentication system.
3.  Never expose the Supabase service-role key to the browser.
4.  Use the least-privileged Supabase client appropriate to the request.
5.  Enable and test RLS on tables containing user, associate, customer,
    investor or other private data.
6.  Do not assume that hiding UI controls provides security.
7.  Use foreign keys, unique constraints, check constraints and indexes
    for integrity.
8.  Use database transactions or SQL RPC functions for multi-row
    critical operations such as:
    -   Creating an associate plus its profile, referral relationship
        and registration.
    -   Approving/rejecting a registration.
    -   Consuming a single-use invitation.
    -   Generating a unique permanent SG ID.
9.  Use server-side trusted identity/JWT claims to determine the actor.
    Never trust `created_by`, `sponsor_id`, `owner_id`, rank or account
    status supplied by the browser.
10. Keep audit records append-only for normal application users.
11. Store timestamps in UTC; format them for the user's locale in the
    UI.
12. Use `timestamptz` for timestamps.
13. Use explicit status enums or constrained values. Avoid ambiguous
    booleans for multi-state lifecycles.
14. Never silently delete or overwrite identity, referral or audit
    history.

## 5. Migration strategy --- Prisma is not the default

Use **Supabase CLI SQL migrations** as the single source of truth for
schema changes. Commit every migration to `supabase/migrations/`.

Why: - Supabase-specific features such as RLS policies, SQL functions,
triggers, grants and extensions are naturally represented in SQL. - A
second independent migration history can drift and create deployment
problems. - Prisma is not required just because the database will
evolve. Supabase migrations already version and apply schema changes.

Use Prisma only if the team identifies a specific benefit that outweighs
the added complexity. If Prisma is approved: - Decide and document which
tool owns migrations. There must be exactly one migration source of
truth. - Do not let Prisma Migrate and Supabase CLI independently modify
the same schema. - Keep RLS policies, grants, triggers and
Supabase-specific SQL in version-controlled SQL migrations. - Review how
the chosen Prisma connection executes under RLS. Do not assume Prisma
automatically carries the end-user Supabase JWT context. - Never use a
privileged database connection in a way that bypasses authorization
accidentally.

Default recommendation for this project: **Supabase JS + SQL
migrations + PostgreSQL functions where transactions are needed; no
Prisma initially.**

## 6. Authentication and authorization rules

### 6.1 Authentication

-   Use Supabase Auth for password sign-in, sign-out, session refresh
    and password recovery.
-   Use server-side session verification for protected routes and APIs.
-   Do not trust client-side session state as the sole security check.
-   Validate account status on every protected server operation.
-   Define how a suspended/disabled account's sessions are revoked or
    rejected.
-   Invitation/password setup must use a secure, single-use, expiring
    token flow. Do not store reusable plaintext invitation tokens.
-   Do not invent invitation expiry or resend limits; make them
    configurable and obtain business approval.

### 6.2 Separate identity dimensions

Do not collapse these into one `role` field:

-   `account_type`: OFFICE, ASSOCIATE, CUSTOMER, INVESTOR.
-   `office_role`: SUPER_ADMIN, ADMIN, IN_OFFICE_ASSOCIATE; nullable
    where not applicable.
-   `associate_rank`: PA, SPA, TM, AGM, BM, RBM, ZBM, EBP, CBP; nullable
    where not applicable.
-   `account_status`: PENDING_APPROVAL, INVITED, ACTIVE, RESTRICTED,
    REJECTED, SUSPENDED, DISABLED (extend only through documented
    decisions).

Enforce valid combinations at the database/application boundary.

### 6.3 Dynamic permissions and navigation

Build permissions as data, not scattered hard-coded checks.

-   Maintain a permission catalogue with stable permission keys,
    e.g.Â `associates.create`, `registrations.approve`,
    `customers.create`.
-   Maintain role/rank-to-permission assignments.
-   Maintain a page/navigation registry that maps each page or route to
    the permission required to view it.
-   Render menus and page links from the registry and the current user's
    effective permissions.
-   Protect the actual page/server component and every API
    independently.
-   Add an authorised permission-management interface for permitted
    administrators.
-   Permission changes must be auditable and take effect without a code
    deployment where practical.
-   Use default-deny: missing permission means denied.
-   Never treat a hidden menu item as access control.
-   Do not permit a role to grant permissions higher than the actor is
    allowed to manage.

The UI registry is for navigation and usability; backend authorization
remains authoritative.

## 7. Associate referral / MLM hierarchy rules

The associate network is a tree-like sponsorship hierarchy, not merely a
text referral code.

Keep these concepts distinct:

-   **Associate ID / SG ID:** permanent identity of an associate.
-   **Sponsor / referred-by associate:** the immediate associate who
    referred the new associate.
-   **Created by:** the authenticated user who performed the
    account-creation action.
-   **Rank:** current business rank; it can change without changing the
    permanent identity or sponsor relationship.

For associate-created accounts, derive the sponsor from the
authenticated associate. For Admin/Super Admin-created accounts, allow
the authorised office user to select an existing sponsor if business
policy permits; otherwise allow an explicitly un-sponsored/root account.
Always store the actual creator separately from the sponsor.

Recommended data model: - `associate_profiles` with unique `sg_id`,
`rank`, and profile identity. - `associate_relationships` or equivalent
with `associate_id`, `sponsor_associate_id`, `created_by_user_id`,
`created_at`, and relationship status. - Optionally a closure table such
as `associate_hierarchy_closure(ancestor_id, descendant_id, depth)` for
efficient descendant queries. Keep the immediate sponsor foreign key as
the canonical direct relationship. Maintain closure rows transactionally
when a relationship is created. - Enforce one immediate sponsor per
associate unless the business explicitly approves multiple
sponsorships. - Prevent self-sponsorship and cycles. - Do not let an
associate edit their sponsor or referral relationship. - Preserve
relationship history; do not silently re-parent an associate. - Rank
promotion must not alter SG ID, sponsor, referral identity or downline.

### Associate visibility rule

An associate may see: 1. Their own profile and permitted own records. 2.
Their **immediate parent/sponsor only** (not the sponsor's parent, and
no further ancestors). 3. All their descendants/downline at every depth,
subject to field-level permissions.

An associate must not see: - Their parent's parent or any higher
ancestor. - Siblings or unrelated branches. - Other associates' private
records outside their own descendant tree. - Fields not explicitly
permitted for the viewer's rank.

Implement these scopes in server-side query services and RLS/database
policies where feasible. Do not fetch the entire hierarchy to the
browser and filter it there. For descendants, use a closure table or a
recursive query with cycle protection. For the parent, fetch exactly the
direct sponsor row. Test that no API, search, export or guessed ID
bypasses these rules.

For Admin and Super Admin, visibility is governed by their office
permissions, not associate tree scope.

## 8. SG ID and referral integrity

-   Generate permanent SG IDs on the server/database using a sequence or
    collision-safe mechanism.
-   Enforce uniqueness in PostgreSQL.
-   Never reuse an SG ID, including after rejection, deactivation or
    deletion.
-   For associates, referral ID equals their permanent SG ID if the
    business retains that convention.
-   Store sponsor relationship separately; do not confuse the referral
    ID with the sponsor ID.
-   Do not derive IDs from editable names, phone numbers or email
    addresses.
-   Keep ID generation inside a transaction where needed.

## 9. API conventions

-   Use versioned endpoints under `/api/v1`.
-   Use the correct HTTP methods and status codes.
-   Validate request bodies, params and query strings with Zod.
-   Authenticate and authorize before returning protected data.
-   Use consistent JSON error shapes without leaking stack traces,
    secrets or database internals.
-   Add pagination and bounded result sizes to list endpoints.
-   Avoid N+1 queries.
-   Never accept client-supplied actor identity or authoritative
    ownership fields.
-   Make sensitive state transitions idempotent where possible.
-   Document endpoints and example requests/responses.

## 10. Security baseline

-   Keep secrets in environment variables; commit only `.env.example`.
-   Never commit credentials, service-role keys, access tokens or real
    user data.
-   Validate all inputs on the server.
-   Apply rate limits to login, password recovery, invitation validation
    and token resend.
-   Protect against IDOR by checking the caller's scope on every record
    access.
-   Use secure cookie/session settings provided by the chosen Supabase
    SSR integration.
-   Use CSRF protections where applicable to the chosen cookie-based
    flow.
-   Avoid logging passwords, tokens, personal documents or sensitive
    data.
-   Use private storage buckets and short-lived signed URLs for private
    files.
-   Apply least privilege to database roles and server credentials.
-   Log security-relevant denials without exposing private information.
-   Review RLS policies with positive and negative tests.

## 11. Code quality and collaboration

Before coding: 1. Inspect the existing repository and current
dependencies. 2. Read `README.md`, `Phase_1_Plan.md` and this
`TechStack.md` fully. 3. Identify existing routes, schema, Supabase
setup, auth provider and conventions. 4. Produce a concise
implementation plan and list conflicts/open decisions. 5. Do not
overwrite or duplicate working code without explaining why.

While coding: - Use TypeScript strict mode; avoid `any`. - Prefer small,
domain-focused modules. - Keep business rules out of UI components. -
Reuse existing components and utilities. - Keep secrets and privileged
operations server-only. - Add tests with each feature, not at the end
only. - Do not create fake production data or hard-code business
totals. - Use seed data only in local/test environments. - Do not
silently change business terminology, rank labels or workflow rules. -
Avoid unrelated refactors. - Keep functions focused and handle errors
explicitly. - Add comments for non-obvious business/security decisions,
not obvious code.

Git workflow: - Work on a feature branch. - Do not push directly to
`main`. - Keep commits focused and descriptive. - Open a pull request
with summary, migrations, tests and screenshots where relevant. -
Resolve conflicts deliberately; do not overwrite another developer's
changes. - Never commit generated secrets or `.env` files.

## 12. Required checks before declaring a task complete

Run and report the results of: - `npm run lint` - `npm run typecheck`
(add this script if absent) - `npm run test` (or the repository's
equivalent) - `npm run build` - Relevant database migration checks -
Relevant Playwright/API tests

Do not claim a check passed unless it was actually run. If a check
cannot run, state why.

For every feature, provide: - Files created/changed. - Database
migrations and rollback considerations. - APIs and permissions added. -
Tests added and results. - Any open business decisions or assumptions. -
Manual test steps.

## 13. Business source-of-truth and conflict handling

Always read and cross-reference: - `README.md` --- master business
requirements and full CRM behavior. - `Phase_1_Plan.md` --- Phase 1
scope, workflows, acceptance criteria and open decisions. -
`TechStack.md` --- technical architecture and engineering rules.

If a requirement is missing, ambiguous or contradictory: 1. Do not
invent a business rule. 2. Do not silently change the source documents.
3. Record the exact ambiguity and affected workflow. 4. Choose a safe
default only if development can proceed without locking in a business
decision. 5. Ask for clarification before implementing irreversible or
financially meaningful behavior.

Phase 1 must not accidentally expand into full plot inventory, booking,
payments, EMI, commission, payout or promotion engines.

------------------------------------------------------------------------

**Default architecture decision:** Next.js App Router + TypeScript +
Supabase Auth + Supabase PostgreSQL + RLS + Supabase CLI SQL migrations.
Prisma is optional and should not be introduced unless a concrete,
documented need is demonstrated.
