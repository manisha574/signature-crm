alter table public.accounts drop constraint if exists username_format;
alter table public.accounts add constraint username_format check (username is null or username ~ '^[A-Za-z0-9]+\.[0-9]{5}$');
create or replace function public.generate_username(p_display_name text, p_sg_id text) returns text language plpgsql immutable as $$ declare clean_name text; begin clean_name := regexp_replace(split_part(trim(p_display_name), ' ', 1), '[^A-Za-z0-9]', '', 'g'); if clean_name = '' then clean_name := 'User'; end if; return initcap(lower(clean_name)) || '.' || right(regexp_replace(upper(p_sg_id), '^SG', ''), 5); end; $$;
update public.accounts set username = public.generate_username(coalesce(display_name, 'User'), sg_id) where office_role is distinct from 'SUPER_ADMIN' and sg_id is not null;
