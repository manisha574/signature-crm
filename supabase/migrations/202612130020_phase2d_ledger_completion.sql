alter table public.customer_payments
  add column if not exists reversed_at timestamptz,
  add column if not exists reversed_by_user_id uuid references auth.users(id) on delete restrict,
  add column if not exists reversal_reason text;

create table public.payment_installments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.customer_bookings(id) on delete restrict,
  installment_number integer not null check (installment_number > 0),
  due_date date not null,
  amount_paise bigint not null check (amount_paise > 0),
  status text not null default 'DUE' check (status in ('DUE','PARTIALLY_PAID','PAID','CANCELLED')),
  created_by_user_id uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  unique (booking_id, installment_number)
);
create index payment_installments_booking_idx on public.payment_installments(booking_id, due_date);

create table public.payment_receipts (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null unique references public.customer_payments(id) on delete restrict,
  receipt_number text not null unique,
  issued_by_user_id uuid not null references auth.users(id) on delete restrict,
  issued_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb
);
alter table public.payment_installments enable row level security;
alter table public.payment_receipts enable row level security;
grant select, insert, update on public.payment_installments to service_role;
grant select, insert on public.payment_receipts to service_role;
