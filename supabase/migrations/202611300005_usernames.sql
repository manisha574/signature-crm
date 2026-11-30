alter table public.accounts add column username text;
update public.accounts set username = lower(sg_id) where office_role <> 'SUPER_ADMIN' and sg_id is not null and username is null;
create unique index accounts_username_unique on public.accounts (lower(username)) where username is not null;
alter table public.accounts add constraint username_format check (username is null or username ~ '^[a-z][a-z0-9_]{2,63}$');
create index accounts_username_lookup on public.accounts (lower(username));
