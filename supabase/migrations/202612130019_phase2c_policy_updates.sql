alter table public.customer_bookings
  add column if not exists cancelled_at timestamptz,
  add column if not exists refunded_at timestamptz,
  add column if not exists refund_approved_by_user_id uuid references auth.users(id) on delete restrict;

alter table public.commission_targets
  add column if not exists project_key text not null default 'ALL_PROJECTS',
  add column if not exists minimum_booking_amount_paise bigint not null default 0 check (minimum_booking_amount_paise >= 0);
create index if not exists commission_targets_project_idx on public.commission_targets(project_key, period_start, period_end);
