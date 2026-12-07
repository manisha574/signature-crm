alter table public.accounts add column if not exists password_set_at timestamptz;

create table if not exists public.associate_joining_links (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null unique,
  sponsor_account_id uuid not null references public.accounts(id) on delete restrict,
  expires_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  constraint joining_link_sponsor_is_associate check (sponsor_account_id is not null)
);
create index if not exists associate_joining_links_sponsor_idx on public.associate_joining_links(sponsor_account_id);
alter table public.associate_joining_links enable row level security;
grant select, insert on public.associate_joining_links to authenticated;
grant select, insert, update on public.associate_joining_links to service_role;
create policy joining_links_owner_read on public.associate_joining_links for select to authenticated using (sponsor_account_id in (select id from public.accounts where auth_user_id = auth.uid()));
create policy joining_links_owner_insert on public.associate_joining_links for insert to authenticated with check (sponsor_account_id in (select id from public.accounts where auth_user_id = auth.uid()));
