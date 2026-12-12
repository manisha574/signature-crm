create table public.customer_payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.customer_bookings(id) on delete restrict,
  customer_account_id uuid references public.accounts(id) on delete restrict,
  amount_paise bigint not null check (amount_paise > 0),
  currency char(3) not null default 'INR' check (currency = 'INR'),
  payment_date date not null,
  payment_method text not null,
  external_reference text,
  proof_metadata jsonb not null default '{}'::jsonb,
  status text not null default 'PENDING_VERIFICATION' check (status in ('RECORDED','PENDING_VERIFICATION','VERIFIED','REJECTED','REVERSED')),
  rejection_reason text,
  recorded_by_user_id uuid not null references auth.users(id) on delete restrict,
  verified_by_user_id uuid references auth.users(id) on delete restrict,
  verified_at timestamptz,
  reversal_transaction_id uuid references public.financial_transactions(id) on delete restrict,
  idempotency_key text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (booking_id, external_reference)
);
create index customer_payments_booking_status_idx on public.customer_payments(booking_id, status, payment_date);
create index customer_payments_customer_idx on public.customer_payments(customer_account_id, status, payment_date);
alter table public.customer_payments enable row level security;
grant select, insert, update on public.customer_payments to service_role;
