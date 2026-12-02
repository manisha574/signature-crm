-- REVIEW-ONLY deployment bundle for migrations 001–009.
-- Do not run until the preflight assumptions below have been compared with a fresh backup.
-- The SD-ID compatibility migration is intentionally excluded.
-- Expected baseline: migrations 001 core tables/types and migration 004 rate-limit table/function
-- were partially applied; all other objects described in the supplied diagnostics are absent.
-- This file is transaction-compatible on Supabase PostgreSQL. It has not been executed.

begin;

-- Fail closed if the live database differs materially from the supplied diagnostics.
do $$
declare
  expected text[];
  actual text[];
  fn_count integer;
  col_count integer;
begin
  if current_schema() <> 'public' then
    raise exception 'Run this script with public as the current schema';
  end if;

  expected := array['ACTIVE','DISABLED','INVITED','PENDING_APPROVAL','REJECTED','RESTRICTED','SUSPENDED'];
  if to_regtype('public.account_status') is null then raise exception 'Missing public.account_status; reconcile migration 001 first'; end if;
  select array_agg(e.enumlabel::text order by e.enumlabel::text) into actual
    from pg_enum e join pg_type t on t.oid=e.enumtypid join pg_namespace n on n.oid=t.typnamespace
    where n.nspname='public' and t.typname='account_status';
  if actual is distinct from expected then raise exception 'Unexpected account_status values: %', actual; end if;

  expected := array['ASSOCIATE','CUSTOMER','INVESTOR','OFFICE'];
  if to_regtype('public.account_type') is null then raise exception 'Missing public.account_type; reconcile migration 001 first'; end if;
  select array_agg(e.enumlabel::text order by e.enumlabel::text) into actual from pg_enum e join pg_type t on t.oid=e.enumtypid join pg_namespace n on n.oid=t.typnamespace where n.nspname='public' and t.typname='account_type';
  if actual is distinct from expected then raise exception 'Unexpected account_type values: %', actual; end if;

  expected := array['ADMIN','IN_OFFICE_ASSOCIATE','SUPER_ADMIN'];
  if to_regtype('public.office_role') is null then raise exception 'Missing public.office_role; reconcile migration 001 first'; end if;
  select array_agg(e.enumlabel::text order by e.enumlabel::text) into actual from pg_enum e join pg_type t on t.oid=e.enumtypid join pg_namespace n on n.oid=t.typnamespace where n.nspname='public' and t.typname='office_role';
  if actual is distinct from expected then raise exception 'Unexpected office_role values: %', actual; end if;

  expected := array['AGM','BM','CBP','EBP','PA','RBM','SPA','TM','ZBM'];
  if to_regtype('public.associate_rank') is null then raise exception 'Missing public.associate_rank; reconcile migration 001 first'; end if;
  select array_agg(e.enumlabel::text order by e.enumlabel::text) into actual from pg_enum e join pg_type t on t.oid=e.enumtypid join pg_namespace n on n.oid=t.typnamespace where n.nspname='public' and t.typname='associate_rank';
  if actual is distinct from expected then raise exception 'Unexpected associate_rank values: %', actual; end if;

  if to_regclass('public.accounts') is null or to_regclass('public.security_audit_logs') is null or to_regclass('public.auth_rate_limits') is null then
    raise exception 'Expected existing accounts, security_audit_logs, and auth_rate_limits tables';
  end if;
  if not (select relrowsecurity from pg_class where oid='public.accounts'::regclass)
     or not (select relrowsecurity from pg_class where oid='public.security_audit_logs'::regclass)
     or not (select relrowsecurity from pg_class where oid='public.auth_rate_limits'::regclass) then
    raise exception 'RLS must already be enabled on the three existing tables';
  end if;

  select count(*) into col_count from information_schema.columns where table_schema='public' and table_name='accounts'
    and column_name in ('id','auth_user_id','account_type','office_role','associate_rank','account_status','display_name','mobile','created_at','updated_at');
  if col_count <> 10 or (select count(*) from information_schema.columns where table_schema='public' and table_name='accounts') <> 10 then
    raise exception 'accounts columns do not exactly match the supplied 10-column baseline';
  end if;
  if exists (
    select 1 from (values
      ('id','uuid','NO'), ('auth_user_id','uuid','NO'), ('account_type','account_type','NO'),
      ('office_role','office_role','YES'), ('associate_rank','associate_rank','YES'),
      ('account_status','account_status','NO'), ('display_name','text','YES'), ('mobile','text','YES'),
      ('created_at','timestamptz','NO'), ('updated_at','timestamptz','NO')
    ) as expected(column_name, udt_name, nullable)
    left join information_schema.columns c on c.table_schema='public' and c.table_name='accounts' and c.column_name=expected.column_name
    where c.column_name is null or c.udt_name<>expected.udt_name or c.is_nullable<>expected.nullable
  ) then raise exception 'accounts column types or nullability differ from migration 001'; end if;
  if not exists (select 1 from pg_constraint where conrelid='public.accounts'::regclass and contype='p' and conkey=array[(select attnum from pg_attribute where attrelid='public.accounts'::regclass and attname='id')]::smallint[]) then
    raise exception 'accounts primary key on id is missing';
  end if;
  if not exists (select 1 from pg_constraint where conrelid='public.accounts'::regclass and conname='accounts_identity_shape' and contype='c') then
    raise exception 'accounts_identity_shape constraint is missing';
  end if;
  if not exists (
    select 1 from pg_constraint c join pg_attribute a on a.attrelid=c.conrelid and a.attnum=any(c.conkey)
    join pg_attribute r on r.attrelid=c.confrelid and r.attnum=any(c.confkey)
    where c.conrelid='public.accounts'::regclass and c.contype='f' and a.attname='auth_user_id'
      and c.confrelid='auth.users'::regclass and r.attname='id' and c.confdeltype='r'
  ) then raise exception 'accounts.auth_user_id foreign key to auth.users(id) is missing or has unexpected delete behavior'; end if;
  if exists (select 1 from pg_indexes where schemaname='public' and tablename='accounts' and indexname='accounts_status_idx'
    and indexdef not like '%(account_status)%') then raise exception 'Existing accounts_status_idx has an unexpected definition'; end if;
  if not exists (
    select 1 from pg_constraint c join pg_attribute a on a.attrelid=c.conrelid and a.attnum=any(c.conkey)
    where c.conrelid='public.accounts'::regclass and c.contype='u' and a.attname='auth_user_id'
  ) then raise exception 'accounts.auth_user_id uniqueness constraint is missing'; end if;
  if exists (select 1 from information_schema.columns where table_schema='public' and table_name='accounts' and column_name in ('sg_id','username','referral_id','created_by_user_id','created_by_sg_id')) then
    raise exception 'One or more 005/009 accounts columns already exist; inspect and reconcile before deployment';
  end if;
  if exists (select 1 from information_schema.columns where table_schema='public' and table_name='auth_rate_limits' and column_name not in ('key','count','reset_at'))
     or (select count(*) from information_schema.columns where table_schema='public' and table_name='auth_rate_limits') <> 3 then
    raise exception 'auth_rate_limits columns differ from migration 004';
  end if;
  if exists (
    select 1 from (values ('key','text','NO'),('count','int4','NO'),('reset_at','timestamptz','NO')) as expected(column_name,udt_name,nullable)
    left join information_schema.columns c on c.table_schema='public' and c.table_name='auth_rate_limits' and c.column_name=expected.column_name
    where c.column_name is null or c.udt_name<>expected.udt_name or c.is_nullable<>expected.nullable
  ) then raise exception 'auth_rate_limits column types or nullability differ from migration 004'; end if;
  if not exists (select 1 from pg_constraint where conrelid='public.auth_rate_limits'::regclass and contype='p' and pg_get_constraintdef(oid)='PRIMARY KEY (key)') then
    raise exception 'auth_rate_limits primary key on key is missing';
  end if;
  if exists (select 1 from information_schema.columns where table_schema='public' and table_name='security_audit_logs' and column_name in ('sg_id','username','referral_id')) then
    raise exception 'Unexpected columns found on security_audit_logs';
  end if;

  select count(*) into fn_count from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='public' and p.proname='consume_rate_limit'
      and pg_get_function_identity_arguments(p.oid)='p_key text, p_limit integer, p_window_seconds integer'
      and p.prorettype='boolean'::regtype;
  if fn_count <> 1 then raise exception 'Expected exactly consume_rate_limit(p_key text, p_limit integer, p_window_seconds integer) returns boolean'; end if;
  if to_regclass('public.sg_id_sequence') is not null or to_regprocedure('public.generate_sg_id()') is not null or to_regprocedure('public.generate_username(text,text)') is not null then
    raise exception 'An ID/username sequence or generator already exists; inspect before applying migration 003/005';
  end if;
  if exists (select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname in ('associate_registrations','invitations','associate_relationships','customer_bookings','joining_contributions')) then
    raise exception 'A staged workflow table already exists; reconcile it before running this bundle';
  end if;
end $$;

-- 001: core identity objects. Existing enums/tables are retained and validated above.
create index if not exists accounts_status_idx on public.accounts(account_status);
alter table public.accounts enable row level security;
alter table public.security_audit_logs enable row level security;
grant usage on schema public to authenticated, service_role;
grant select on public.accounts to authenticated;
grant select, insert, update on public.accounts to service_role;
grant select, insert on public.security_audit_logs to authenticated;
grant select, insert on public.security_audit_logs to service_role;

do $$ begin
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='accounts' and policyname='accounts_self_read') then
    create policy accounts_self_read on public.accounts for select to authenticated using (auth_user_id = auth.uid());
  elsif not exists (select 1 from pg_policies where schemaname='public' and tablename='accounts' and policyname='accounts_self_read' and cmd='SELECT' and roles @> array['authenticated']::name[] and qual like '%auth_user_id%auth.uid()%') then
    raise exception 'Existing accounts_self_read policy differs from migration 001';
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='security_audit_logs' and policyname='audit_actor_insert') then
    create policy audit_actor_insert on public.security_audit_logs for insert to authenticated with check (actor_user_id = auth.uid());
  elsif not exists (select 1 from pg_policies where schemaname='public' and tablename='security_audit_logs' and policyname='audit_actor_insert' and cmd='INSERT' and roles @> array['authenticated']::name[] and with_check like '%actor_user_id%auth.uid()%') then
    raise exception 'Existing audit_actor_insert policy differs from migration 001';
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='security_audit_logs' and policyname='audit_actor_read') then
    create policy audit_actor_read on public.security_audit_logs for select to authenticated using (actor_user_id = auth.uid());
  elsif not exists (select 1 from pg_policies where schemaname='public' and tablename='security_audit_logs' and policyname='audit_actor_read' and cmd='SELECT' and roles @> array['authenticated']::name[] and qual like '%actor_user_id%auth.uid()%') then
    raise exception 'Existing audit_actor_read policy differs from migration 001';
  end if;
end $$;

-- 002: original migration is grant-only; grants above reproduce its effective privileges.

-- 003: permanent legacy SG generator and initial onboarding tables.
create sequence public.sg_id_sequence start with 1 increment by 1 no minvalue no maxvalue cache 1;
alter table public.accounts add column sg_id text;
alter table public.accounts add constraint accounts_sg_id_key unique (sg_id);
create or replace function public.generate_sg_id() returns text
language plpgsql security definer set search_path=public as $$
begin
  return 'SG' || lpad(nextval('public.sg_id_sequence')::text, 6, '0');
end;
$$;

create table public.associate_registrations (
  id uuid primary key default gen_random_uuid(),
  applicant_auth_user_id uuid not null references auth.users(id) on delete restrict,
  created_by_user_id uuid not null references auth.users(id) on delete restrict,
  sponsor_account_id uuid references public.accounts(id) on delete restrict,
  proposed_rank public.associate_rank not null,
  joining_method text not null check (joining_method in ('PERSONAL_PLOT_BOOKING','CUSTOMER_REFERENCE')),
  status text not null default 'PENDING' check (status in ('PENDING','APPROVED','REJECTED')),
  rejection_reason text,
  decided_by_user_id uuid references auth.users(id),
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  constraint one_registration_per_applicant unique (applicant_auth_user_id)
);
create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.accounts(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  revoked_at timestamptz,
  created_by_user_id uuid references auth.users(id),
  created_at timestamptz not null default now()
);
alter table public.associate_registrations enable row level security;
alter table public.invitations enable row level security;
grant select, insert on public.associate_registrations to authenticated;
grant select, insert, update on public.associate_registrations to service_role;
grant select on public.invitations to authenticated;
grant select, insert, update on public.invitations to service_role;
do $$ begin
  create policy registrations_creator_read on public.associate_registrations for select to authenticated using (created_by_user_id = auth.uid() or applicant_auth_user_id = auth.uid());
  create policy registrations_creator_insert on public.associate_registrations for insert to authenticated with check (created_by_user_id = auth.uid());
  create policy invitations_owner_read on public.invitations for select to authenticated using (account_id in (select id from public.accounts where auth_user_id = auth.uid()));
end $$;

-- 004: preserve the existing rate-limit table and exact function signature; replace its body
-- with the migration's original atomic row-lock/upsert implementation.
alter table public.auth_rate_limits enable row level security;
revoke all on public.auth_rate_limits from anon, authenticated;
grant select, insert, update, delete on public.auth_rate_limits to service_role;
create or replace function public.consume_rate_limit(p_key text, p_limit integer, p_window_seconds integer)
returns boolean language plpgsql security definer set search_path=public as $$
declare current_row public.auth_rate_limits%rowtype;
begin
  select * into current_row from public.auth_rate_limits where key=p_key for update;
  if not found or current_row.reset_at <= now() then
    insert into public.auth_rate_limits(key,count,reset_at)
      values(p_key,1,now()+make_interval(secs=>p_window_seconds))
      on conflict(key) do update set count=1,reset_at=excluded.reset_at;
    return true;
  end if;
  if current_row.count >= p_limit then return false; end if;
  update public.auth_rate_limits set count=count+1 where key=p_key;
  return true;
end;
$$;

-- 005 and 006: username column, final username constraint, and generator.
alter table public.accounts add column username text;
update public.accounts set username=lower(sg_id) where office_role <> 'SUPER_ADMIN' and sg_id is not null and username is null;
create unique index accounts_username_unique on public.accounts(lower(username)) where username is not null;
alter table public.accounts add constraint username_format check (username is null or username ~ '^[A-Za-z0-9]+\.[0-9]{5}$');
create index accounts_username_lookup on public.accounts(lower(username));
create or replace function public.generate_username(p_display_name text, p_sg_id text) returns text
language plpgsql immutable as $$
declare clean_name text;
begin
  clean_name:=regexp_replace(split_part(trim(p_display_name),' ',1),'[^A-Za-z0-9]','','g');
  if clean_name='' then clean_name:='User'; end if;
  return initcap(lower(clean_name)) || '.' || right(regexp_replace(upper(p_sg_id),'^SG',''),5);
end;
$$;
update public.accounts set username=public.generate_username(coalesce(display_name,'User'),sg_id)
  where office_role is distinct from 'SUPER_ADMIN' and sg_id is not null;

-- 007: associate sponsorship relationship graph.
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
create index associate_relationships_parent_idx on public.associate_relationships(parent_account_id,relationship_status);
alter table public.associate_relationships enable row level security;
grant select, insert on public.associate_relationships to authenticated;
grant select, insert, update on public.associate_relationships to service_role;
create policy relationship_participant_read on public.associate_relationships for select to authenticated using (
  child_account_id in (select id from public.accounts where auth_user_id=auth.uid()) or
  parent_account_id in (select id from public.accounts where auth_user_id=auth.uid())
);
create policy relationship_creator_insert on public.associate_relationships for insert to authenticated with check (created_by_user_id=auth.uid());

-- 008: joining evidence and contribution workflows. Final joining_method values include both
-- original values and IN_PERSON/ONLINE, as migration 008 specifies.
alter table public.associate_registrations drop constraint associate_registrations_joining_method_check;
alter table public.associate_registrations add constraint associate_registrations_joining_method_check
  check (joining_method in ('IN_PERSON','ONLINE','PERSONAL_PLOT_BOOKING','CUSTOMER_REFERENCE'));
alter table public.associate_registrations
  add column applicant_details jsonb not null default '{}'::jsonb,
  add column plot_booking_details jsonb,
  add column customer_reference_details jsonb,
  add column joining_requirement numeric(12,2) not null default 11000,
  add column joining_requirement_met boolean not null default false;
create table public.customer_bookings (
  id uuid primary key default gen_random_uuid(),
  associate_account_id uuid not null references public.accounts(id) on delete restrict,
  customer_details jsonb not null,
  booking_details jsonb not null,
  booking_amount numeric(12,2) not null check (booking_amount>0),
  eligible_amount numeric(12,2) not null default 0 check (eligible_amount>=0),
  payment_status text not null default 'PENDING' check (payment_status in ('PENDING','VERIFIED','REJECTED')),
  booking_status text not null default 'PENDING' check (booking_status in ('PENDING','APPROVED','REJECTED')),
  created_by_user_id uuid not null references auth.users(id) on delete restrict,
  verified_by_user_id uuid references auth.users(id),
  verified_at timestamptz,
  created_at timestamptz not null default now()
);
create index customer_bookings_associate_idx on public.customer_bookings(associate_account_id,booking_status,payment_status);
create table public.joining_contributions (
  id uuid primary key default gen_random_uuid(),
  associate_account_id uuid not null references public.accounts(id) on delete restrict,
  customer_booking_id uuid not null unique references public.customer_bookings(id) on delete restrict,
  eligible_amount numeric(12,2) not null check (eligible_amount>=0),
  contribution_amount numeric(12,2) not null check (contribution_amount>=0),
  status text not null default 'PENDING' check (status in ('PENDING','APPROVED','REJECTED')),
  verified_by_user_id uuid references auth.users(id),
  verified_at timestamptz,
  created_at timestamptz not null default now()
);
create index joining_contributions_associate_idx on public.joining_contributions(associate_account_id,status);
alter table public.customer_bookings enable row level security;
alter table public.joining_contributions enable row level security;
grant select, insert on public.customer_bookings to authenticated;
grant select on public.joining_contributions to authenticated;
grant select, insert, update on public.customer_bookings to service_role;
grant select, insert, update on public.joining_contributions to service_role;
create policy customer_booking_participant_read on public.customer_bookings for select to authenticated using (associate_account_id in (select id from public.accounts where auth_user_id=auth.uid()));
create policy customer_booking_creator_insert on public.customer_bookings for insert to authenticated with check (created_by_user_id=auth.uid());
create policy joining_contribution_participant_read on public.joining_contributions for select to authenticated using (associate_account_id in (select id from public.accounts where auth_user_id=auth.uid()));

-- 009: attribution and invitation controls. revoked_at already exists from 003, so it is not
-- added twice; retain its existing column definition and add only missing invitation controls.
alter table public.accounts add column referral_id text generated always as (sg_id) stored;
alter table public.accounts add column created_by_user_id uuid references auth.users(id) on delete set null;
alter table public.accounts add column created_by_sg_id text;
create index accounts_creator_idx on public.accounts(created_by_user_id,account_type);
alter table public.invitations add column revoked_by_user_id uuid references auth.users(id) on delete set null;
alter table public.invitations add column resend_count integer not null default 0;

commit;

-- Post-deployment verification. Review every result; expected rows should be present and RLS on.
select table_name, column_name, data_type, is_nullable, column_default, is_generated, generation_expression
from information_schema.columns
where table_schema='public' and table_name in (
  'accounts','security_audit_logs','auth_rate_limits','associate_registrations','invitations',
  'associate_relationships','customer_bookings','joining_contributions'
)
order by table_name, ordinal_position;

select n.nspname as schema_name, c.relname as object_name, c.relkind,
       c.relrowsecurity as rls_enabled, c.relforcerowsecurity as rls_forced
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname in (
  'accounts','security_audit_logs','auth_rate_limits','associate_registrations','invitations',
  'associate_relationships','customer_bookings','joining_contributions','sg_id_sequence'
)
order by c.relkind,c.relname;

select t.typname as enum_name, e.enumsortorder, e.enumlabel
from pg_type t join pg_namespace n on n.oid=t.typnamespace join pg_enum e on e.enumtypid=t.oid
where n.nspname='public' and t.typname in ('account_type','office_role','associate_rank','account_status')
order by t.typname,e.enumsortorder;

select p.oid::regprocedure as function_signature, pg_get_function_result(p.oid) as result_type,
       p.prosecdef as security_definer, p.proconfig as function_settings
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname in ('generate_sg_id','generate_username','consume_rate_limit')
order by p.proname;

select tablename, indexname, indexdef from pg_indexes
where schemaname='public' and tablename in (
  'accounts','associate_relationships','customer_bookings','joining_contributions'
)
order by tablename,indexname;

select conrelid::regclass as table_name, conname, contype, pg_get_constraintdef(oid) as definition
from pg_constraint
where connamespace='public'::regnamespace and conrelid::regclass::text in (
  'accounts','public.accounts','associate_registrations','public.associate_registrations',
  'invitations','public.invitations','associate_relationships','public.associate_relationships',
  'customer_bookings','public.customer_bookings','joining_contributions','public.joining_contributions'
)
order by table_name,conname;

select schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
from pg_policies where schemaname='public'
  and tablename in ('accounts','security_audit_logs','auth_rate_limits','associate_registrations','invitations','associate_relationships','customer_bookings','joining_contributions')
order by tablename,policyname;

select table_schema, table_name, grantee, privilege_type, is_grantable
from information_schema.table_privileges
where table_schema='public' and table_name in (
  'accounts','security_audit_logs','auth_rate_limits','associate_registrations','invitations',
  'associate_relationships','customer_bookings','joining_contributions'
)
order by table_name,grantee,privilege_type;

select routine_schema, routine_name, specific_name, grantee, privilege_type, is_grantable
from information_schema.routine_privileges
where routine_schema='public' and routine_name in ('generate_sg_id','generate_username','consume_rate_limit')
order by routine_name,grantee,privilege_type;

select sequence_schema, sequence_name, grantee, privilege_type, is_grantable
from information_schema.sequence_privileges
where sequence_schema='public' and sequence_name='sg_id_sequence'
order by grantee,privilege_type;

select rolname, has_schema_privilege(oid,'public','USAGE') as has_usage,
       has_schema_privilege(oid,'public','CREATE') as has_create
from pg_roles where rolname in ('authenticated','service_role') order by rolname;

select event_object_schema, event_object_table, trigger_name, event_manipulation,
       action_timing, action_statement, action_orientation
from information_schema.triggers
where event_object_schema='public' and event_object_table in (
  'accounts','security_audit_logs','auth_rate_limits','associate_registrations','invitations',
  'associate_relationships','customer_bookings','joining_contributions'
)
order by event_object_table,trigger_name,event_manipulation;

select sequence_schema, sequence_name, data_type, start_value, minimum_value, maximum_value, increment, cycle_option
from information_schema.sequences where sequence_schema='public' and sequence_name='sg_id_sequence';
