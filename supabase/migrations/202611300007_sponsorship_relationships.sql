create table public.associate_relationships (
  id uuid primary key default gen_random_uuid(),
  child_account_id uuid not null unique references public.accounts(id) on delete restrict,
  parent_account_id uuid not null references public.accounts(id) on delete restrict,
  relationship_status text not null default 'PENDING' check (relationship_status in ('PENDING','ACTIVE','REJECTED')),
  created_by_user_id uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  activated_at timestamptz,
  constraint no_self_sponsorship check (child_account_id <> parent_account_id)
);
create index associate_relationships_parent_idx on public.associate_relationships(parent_account_id, relationship_status);
alter table public.associate_relationships enable row level security;
grant select, insert on public.associate_relationships to authenticated;
grant select, insert, update on public.associate_relationships to service_role;
create policy relationship_participant_read on public.associate_relationships for select to authenticated using (
  child_account_id in (select id from public.accounts where auth_user_id = auth.uid()) or
  parent_account_id in (select id from public.accounts where auth_user_id = auth.uid())
);
create policy relationship_creator_insert on public.associate_relationships for insert to authenticated with check (created_by_user_id = auth.uid());
