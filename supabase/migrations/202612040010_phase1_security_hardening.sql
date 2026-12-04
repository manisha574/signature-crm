create or replace function public.get_active_descendant_account_ids(root_account_id uuid)
returns table(account_id uuid)
language sql
security definer
set search_path = public
as $$
  with recursive descendants(account_id) as (
    select child_account_id from public.associate_relationships
    where parent_account_id = root_account_id and relationship_status = 'ACTIVE'
    union
    select relationship.child_account_id
    from public.associate_relationships relationship
    join descendants on descendants.account_id = relationship.parent_account_id
    where relationship.relationship_status = 'ACTIVE'
  )
  select account_id from descendants;
$$;
revoke all on function public.get_active_descendant_account_ids(uuid) from public, anon, authenticated;
grant execute on function public.get_active_descendant_account_ids(uuid) to service_role;

create or replace function public.prevent_relationship_cycle()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if exists (
    with recursive ancestors(account_id) as (
      select new.parent_account_id
      union
      select relationship.parent_account_id
      from public.associate_relationships relationship
      join ancestors on ancestors.account_id = relationship.child_account_id
      where relationship.relationship_status = 'ACTIVE'
    )
    select 1 from ancestors where account_id = new.child_account_id
  ) then raise exception 'associate relationship would create a cycle'; end if;
  return new;
end;
$$;
drop trigger if exists associate_relationship_cycle_check on public.associate_relationships;
create trigger associate_relationship_cycle_check
before insert or update of child_account_id, parent_account_id, relationship_status
on public.associate_relationships for each row execute function public.prevent_relationship_cycle();
