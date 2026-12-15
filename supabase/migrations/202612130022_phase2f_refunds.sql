alter table public.customer_bookings drop constraint if exists customer_bookings_booking_status_check;
alter table public.customer_bookings add constraint customer_bookings_booking_status_check check (booking_status in ('PENDING','APPROVED','REJECTED','CANCELLED','REFUNDED'));

create table public.cancellation_requests (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.customer_bookings(id) on delete restrict,
  reason text not null,
  status text not null default 'REQUESTED' check (status in ('REQUESTED','APPROVED','REJECTED','REFUNDED')),
  requested_by_user_id uuid not null references auth.users(id) on delete restrict,
  decided_by_user_id uuid references auth.users(id) on delete restrict,
  decided_at timestamptz,
  rejection_reason text,
  created_at timestamptz not null default now()
);
create table public.refund_calculations (
  id uuid primary key default gen_random_uuid(),
  cancellation_request_id uuid not null unique references public.cancellation_requests(id) on delete restrict,
  total_paid_paise bigint not null check (total_paid_paise >= 0),
  deduction_paise bigint not null check (deduction_paise >= 0),
  refundable_amount_paise bigint not null check (refundable_amount_paise >= 0),
  status text not null default 'APPROVED' check (status in ('APPROVED','PARTIALLY_DISBURSED','DISBURSED')),
  created_at timestamptz not null default now()
);
create table public.refund_disbursements (
  id uuid primary key default gen_random_uuid(),
  refund_calculation_id uuid not null references public.refund_calculations(id) on delete restrict,
  amount_paise bigint not null check (amount_paise > 0),
  payment_method text not null,
  payment_date date not null,
  external_reference text,
  proof_metadata jsonb not null default '{}'::jsonb,
  paid_by_user_id uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  unique (refund_calculation_id, external_reference)
);
alter table public.cancellation_requests enable row level security;
alter table public.refund_calculations enable row level security;
alter table public.refund_disbursements enable row level security;
grant select, insert, update on public.cancellation_requests to service_role;
grant select, insert, update on public.refund_calculations to service_role;
grant select, insert on public.refund_disbursements to service_role;
