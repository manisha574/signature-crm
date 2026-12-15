create table public.payout_batches (
  id uuid primary key default gen_random_uuid(),
  status text not null default 'GENERATED' check (status in ('GENERATED','VERIFIED','APPROVED','PAYABLE','PAID','REJECTED')),
  total_amount_paise bigint not null default 0 check (total_amount_paise >= 0),
  created_by_user_id uuid not null references auth.users(id) on delete restrict,
  verified_by_user_id uuid references auth.users(id) on delete restrict,
  approved_by_user_id uuid references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  verified_at timestamptz,
  approved_at timestamptz,
  rejection_reason text
);
create table public.payout_items (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.payout_batches(id) on delete restrict,
  entitlement_id uuid not null unique references public.commission_entitlements(id) on delete restrict,
  approved_amount_paise bigint not null check (approved_amount_paise > 0),
  settled_amount_paise bigint not null default 0 check (settled_amount_paise >= 0 and settled_amount_paise <= approved_amount_paise),
  created_at timestamptz not null default now()
);
create table public.payout_transactions (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.payout_batches(id) on delete restrict,
  payout_item_id uuid not null references public.payout_items(id) on delete restrict,
  amount_paise bigint not null check (amount_paise > 0),
  payment_method text not null default 'BANK_TRANSFER',
  payment_date date not null,
  external_reference text,
  proof_metadata jsonb not null default '{}'::jsonb,
  paid_by_user_id uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  unique (payout_item_id, external_reference)
);
alter table public.payout_batches enable row level security;
alter table public.payout_items enable row level security;
alter table public.payout_transactions enable row level security;
grant select, insert, update on public.payout_batches to service_role;
grant select, insert, update on public.payout_items to service_role;
grant select, insert on public.payout_transactions to service_role;
