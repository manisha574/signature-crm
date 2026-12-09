-- Reconcile registrations approved before account activation became idempotent.
-- Accounts with a recorded password become ACTIVE; others become INVITED so setup can be completed.
update public.accounts a
set account_status = case when a.password_set_at is not null then 'ACTIVE'::public.account_status else 'INVITED'::public.account_status end
from public.associate_registrations r
where r.applicant_auth_user_id = a.auth_user_id
  and r.status = 'APPROVED'
  and a.account_status in ('PENDING_APPROVAL', 'INVITED', 'RESTRICTED');

update public.associate_relationships ar
set relationship_status = 'ACTIVE', activated_at = coalesce(ar.activated_at, now())
from public.associate_registrations r
join public.accounts a on a.auth_user_id = r.applicant_auth_user_id
where r.status = 'APPROVED'
  and ar.child_account_id = a.id
  and ar.relationship_status = 'PENDING';
