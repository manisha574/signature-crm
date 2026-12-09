create table public.commission_targets (
  id uuid primary key default gen_random_uuid(),
  associate_account_id uuid not null references public.accounts(id) on delete restrict,
  period_start date not null,
  period_end date not null,
  target_plot_count integer not null check (target_plot_count > 0),
  incentive_amount_paise bigint not null default 300000 check (incentive_amount_paise >= 0),
  status text not null default 'DRAFT' check (status in ('DRAFT','ACTIVE','CLOSED')),
  created_by_user_id uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint commission_targets_period_valid check (period_end > period_start),
  unique (associate_account_id, period_start, period_end)
);
create index commission_targets_associate_period_idx on public.commission_targets(associate_account_id, period_start, period_end);

create table public.incentive_entitlements (
  id uuid primary key default gen_random_uuid(),
  target_id uuid not null references public.commission_targets(id) on delete restrict,
  associate_account_id uuid not null references public.accounts(id) on delete restrict,
  eligible_plot_count integer not null check (eligible_plot_count >= 0),
  target_plot_count integer not null check (target_plot_count > 0),
  incentive_amount_paise bigint not null check (incentive_amount_paise >= 0),
  status text not null default 'PENDING_POLICY' check (status in ('PENDING_POLICY','GENERATED','VERIFIED','APPROVED','PAYABLE','PAID','REVERSED')),
  created_at timestamptz not null default now(),
  unique (target_id, associate_account_id)
);
alter table public.commission_targets enable row level security;
alter table public.incentive_entitlements enable row level security;
grant select, insert, update on public.commission_targets to service_role;
grant select, insert, update on public.incentive_entitlements to service_role;
