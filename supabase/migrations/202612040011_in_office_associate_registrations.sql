-- In-Office Associate is an office role, not a field Associate rank.
-- Existing registrations keep their proposed_rank values and get a NULL office role.
alter table public.associate_registrations
  alter column proposed_rank drop not null,
  add column if not exists proposed_office_role public.office_role;

alter table public.associate_registrations
  drop constraint if exists associate_registrations_target_role_check;

alter table public.associate_registrations
  add constraint associate_registrations_target_role_check
  check (
    (proposed_rank is not null and proposed_office_role is null)
    or (proposed_rank is null and proposed_office_role = 'IN_OFFICE_ASSOCIATE')
  );
