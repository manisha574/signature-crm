create table public.commission_statements (
  id uuid primary key default gen_random_uuid(),
  associate_account_id uuid not null references public.accounts(id) on delete restrict,
  period_start date not null,
  period_end date not null,
  status text not null default 'GENERATED' check (status in ('GENERATED','VERIFIED','APPROVED','LOCKED','REJECTED')),
  created_by_user_id uuid not null references auth.users(id) on delete restrict,
  verified_by_user_id uuid references auth.users(id) on delete restrict,
  approved_by_user_id uuid references auth.users(id) on delete restrict,
  verified_at timestamptz,
  approved_at timestamptz,
  rejection_reason text,
  created_at timestamptz not null default now(),
  unique (associate_account_id, period_start, period_end)
);
create table public.commission_statement_items (
  id uuid primary key default gen_random_uuid(),
  statement_id uuid not null references public.commission_statements(id) on delete restrict,
  entitlement_id uuid not null references public.commission_entitlements(id) on delete restrict,
  amount_paise bigint not null check (amount_paise >= 0),
  unique (statement_id, entitlement_id)
);
alter table public.commission_statements enable row level security;
alter table public.commission_statement_items enable row level security;
grant select, insert, update on public.commission_statements to service_role;
grant select, insert on public.commission_statement_items to service_role;
