-- Phase 2A: financial foundation only. No workflow generation is enabled here.

create table public.financial_configurations (
  id uuid primary key default gen_random_uuid(),
  version text not null unique,
  effective_from timestamptz not null,
  effective_to timestamptz,
  status text not null default 'DRAFT' check (status in ('DRAFT','ACTIVE','RETIRED')),
  configuration jsonb not null default '{}'::jsonb,
  created_by_user_id uuid not null references auth.users(id) on delete restrict,
  activated_by_user_id uuid references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  activated_at timestamptz,
  constraint financial_configurations_dates check (effective_to is null or effective_to > effective_from),
  constraint financial_configurations_activation check ((status = 'ACTIVE') = (activated_at is not null and activated_by_user_id is not null))
);
create unique index financial_configurations_one_active on public.financial_configurations(status) where status = 'ACTIVE';

create table public.financial_transactions (
  id uuid primary key default gen_random_uuid(),
  transaction_type text not null check (transaction_type in ('PAYMENT','COMMISSION','PAYOUT','REFUND','ADJUSTMENT','REVERSAL','INVESTMENT')),
  status text not null default 'RECORDED' check (status in ('RECORDED','SUBMITTED','VERIFIED','APPROVED','PAYABLE','PAID','REJECTED','REVERSED','CANCELLED')),
  amount_paise bigint not null check (amount_paise >= 0),
  currency char(3) not null default 'INR' check (currency = 'INR'),
  source_reference text not null,
  related_transaction_id uuid references public.financial_transactions(id) on delete restrict,
  customer_account_id uuid references public.accounts(id) on delete restrict,
  investor_account_id uuid references public.accounts(id) on delete restrict,
  associate_account_id uuid references public.accounts(id) on delete restrict,
  booking_id uuid references public.customer_bookings(id) on delete restrict,
  created_by_user_id uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint financial_transactions_source_unique unique (transaction_type, source_reference),
  constraint financial_transactions_related_not_self check (related_transaction_id is null or related_transaction_id <> id)
);
create index financial_transactions_source_idx on public.financial_transactions(source_reference);
create index financial_transactions_customer_idx on public.financial_transactions(customer_account_id, created_at desc);
create index financial_transactions_associate_idx on public.financial_transactions(associate_account_id, created_at desc);

create table public.financial_idempotency_keys (
  id uuid primary key default gen_random_uuid(),
  scope text not null,
  idempotency_key text not null,
  request_hash text not null,
  transaction_id uuid references public.financial_transactions(id) on delete restrict,
  created_by_user_id uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  unique (scope, idempotency_key),
  check (length(idempotency_key) between 16 and 128)
);

create table public.commission_calculations (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.customer_bookings(id) on delete restrict,
  commission_base_paise bigint not null check (commission_base_paise >= 0),
  configuration_version text not null references public.financial_configurations(version) on delete restrict,
  formula_version text not null,
  status text not null default 'GENERATED' check (status in ('GENERATED','VERIFIED','APPROVED','REJECTED','REVERSED')),
  hierarchy_snapshot jsonb not null default '[]'::jsonb,
  calculated_at timestamptz not null default now(),
  triggered_by_user_id uuid not null references auth.users(id) on delete restrict,
  unique (booking_id, formula_version, configuration_version)
);

create table public.commission_entitlements (
  id uuid primary key default gen_random_uuid(),
  calculation_id uuid not null references public.commission_calculations(id) on delete restrict,
  beneficiary_account_id uuid not null references public.accounts(id) on delete restrict,
  beneficiary_rank public.associate_rank,
  commission_type text not null check (commission_type in ('DIRECT','LEADERSHIP')),
  rate_bps integer check (rate_bps is null or rate_bps between 0 and 10000),
  amount_paise bigint not null check (amount_paise >= 0),
  status text not null default 'GENERATED' check (status in ('GENERATED','VERIFIED','APPROVED','PAYABLE','PAID','REVERSED')),
  unique (calculation_id, beneficiary_account_id, commission_type)
);

alter table public.financial_configurations enable row level security;
alter table public.financial_transactions enable row level security;
alter table public.financial_idempotency_keys enable row level security;
alter table public.commission_calculations enable row level security;
alter table public.commission_entitlements enable row level security;

grant usage on schema public to service_role;
grant select, insert, update on public.financial_configurations to service_role;
grant select, insert, update on public.financial_transactions to service_role;
grant select, insert on public.financial_idempotency_keys to service_role;
grant select, insert, update on public.commission_calculations to service_role;
grant select, insert, update on public.commission_entitlements to service_role;

-- Protect all audit history, including future financial events, from ordinary writes.
create or replace function public.prevent_audit_mutation() returns trigger language plpgsql security definer set search_path = public as $$
begin
  raise exception 'security audit logs are append-only';
end; $$;
revoke update, delete on public.security_audit_logs from authenticated, service_role;
create or replace trigger security_audit_logs_append_only
before update or delete on public.security_audit_logs
for each row execute function public.prevent_audit_mutation();
