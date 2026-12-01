create type public.account_type as enum ('OFFICE','ASSOCIATE','CUSTOMER','INVESTOR');
create type public.office_role as enum ('SUPER_ADMIN','ADMIN','IN_OFFICE_ASSOCIATE');
create type public.associate_rank as enum ('PA','SPA','TM','AGM','BM','RBM','ZBM','EBP','CBP');
create type public.account_status as enum ('PENDING_APPROVAL','INVITED','ACTIVE','RESTRICTED','REJECTED','SUSPENDED','DISABLED');
create table public.accounts (id uuid primary key default gen_random_uuid(), auth_user_id uuid not null unique references auth.users(id) on delete restrict, account_type public.account_type not null, office_role public.office_role, associate_rank public.associate_rank, account_status public.account_status not null default 'PENDING_APPROVAL', display_name text, mobile text, created_at timestamptz not null default now(), updated_at timestamptz not null default now(), constraint accounts_identity_shape check ((account_type = 'OFFICE' and office_role is not null and associate_rank is null) or (account_type = 'ASSOCIATE' and office_role is null and associate_rank is not null) or (account_type in ('CUSTOMER','INVESTOR') and office_role is null and associate_rank is null)));
create index accounts_status_idx on public.accounts(account_status);
create table public.security_audit_logs (id uuid primary key default gen_random_uuid(), actor_user_id uuid references auth.users(id) on delete set null, target_user_id uuid references auth.users(id) on delete set null, event_type text not null, metadata jsonb not null default '{}'::jsonb, correlation_id text, created_at timestamptz not null default now());
alter table public.accounts enable row level security; alter table public.security_audit_logs enable row level security;
create policy accounts_self_read on public.accounts for select to authenticated using (auth_user_id = auth.uid());
-- No client update policy: identity and status changes are trusted server-side operations.
create policy audit_actor_insert on public.security_audit_logs for insert to authenticated with check (actor_user_id = auth.uid());
create policy audit_actor_read on public.security_audit_logs for select to authenticated using (actor_user_id = auth.uid());
