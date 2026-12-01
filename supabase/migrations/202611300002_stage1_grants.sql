-- Supabase API roles need explicit privileges in addition to RLS policies.
grant usage on schema public to authenticated, service_role;
grant select on public.accounts to authenticated;
grant select, insert, update on public.accounts to service_role;
grant select, insert on public.security_audit_logs to authenticated;
grant select, insert on public.security_audit_logs to service_role;
