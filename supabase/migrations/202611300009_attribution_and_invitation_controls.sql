alter table public.accounts add column if not exists referral_id text generated always as (sg_id) stored;
alter table public.accounts add column if not exists created_by_user_id uuid references auth.users(id) on delete set null;
alter table public.accounts add column if not exists created_by_sg_id text;
create index if not exists accounts_creator_idx on public.accounts(created_by_user_id, account_type);
alter table public.invitations add column if not exists revoked_by_user_id uuid references auth.users(id) on delete set null;
alter table public.invitations add column if not exists revoked_at timestamptz;
alter table public.invitations add column if not exists resend_count integer not null default 0;
