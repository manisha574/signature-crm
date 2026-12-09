-- Apply the confirmed PDF policies to Phase 2B commission records.
alter table public.commission_entitlements drop constraint if exists commission_entitlements_status_check;
alter table public.commission_entitlements add constraint commission_entitlements_status_check check (status in ('GENERATED','VERIFIED','APPROVED','PAYABLE','PAID','REVERSED','ON_HOLD','RETAINED_BY_COMPANY'));
alter table public.commission_entitlements alter column beneficiary_account_id drop not null;
alter table public.commission_entitlements add column if not exists hold_reason text;
alter table public.commission_calculations add column if not exists verified_by_user_id uuid references auth.users(id) on delete restrict;
alter table public.commission_calculations add column if not exists verified_at timestamptz;
alter table public.commission_calculations add column if not exists rejection_reason text;

create or replace function public.generate_commission_calculation(
  p_booking_id uuid, p_configuration_version text, p_formula_version text, p_actor_user_id uuid
) returns uuid language plpgsql security definer set search_path = public as $$
declare
  booking_row public.customer_bookings%rowtype; seller public.accounts%rowtype; config_row public.financial_configurations%rowtype;
  calculation_id uuid; direct_rate numeric; hierarchy jsonb;
begin
  select * into booking_row from public.customer_bookings where id = p_booking_id;
  if not found then raise exception 'BOOKING_NOT_FOUND'; end if;
  if booking_row.booking_status <> 'APPROVED' or booking_row.payment_status <> 'VERIFIED' then raise exception 'BOOKING_NOT_QUALIFIED'; end if;
  if booking_row.booking_amount is null or booking_row.booking_amount <= 0 then raise exception 'ELIGIBLE_PAYMENT_REQUIRED'; end if;
  if booking_row.final_agreed_price_paise is null or booking_row.final_agreed_price_paise <= 0 then raise exception 'FINAL_PRICE_REQUIRED'; end if;
  select * into seller from public.accounts where id = booking_row.associate_account_id;
  if not found or seller.account_type <> 'ASSOCIATE' or seller.associate_rank is null then raise exception 'DIRECT_SELLER_INVALID'; end if;
  if seller.account_status <> 'ACTIVE' then raise exception 'DIRECT_SELLER_NOT_ACTIVE'; end if;
  select * into config_row from public.financial_configurations where version = p_configuration_version and status = 'ACTIVE';
  if not found then raise exception 'CONFIGURATION_NOT_ACTIVE'; end if;
  direct_rate := nullif(config_row.configuration->'directRates'->>seller.associate_rank::text, '')::numeric;
  if direct_rate is null then raise exception 'DIRECT_RATE_NOT_APPROVED'; end if;

  with recursive chain as (
    select r.parent_account_id account_id, 1 depth from public.associate_relationships r where r.child_account_id = seller.id and r.relationship_status = 'ACTIVE'
    union all
    select r.parent_account_id, chain.depth + 1 from public.associate_relationships r join chain on chain.account_id = r.child_account_id where r.relationship_status = 'ACTIVE' and chain.depth < 100
  ) select coalesce(jsonb_agg(jsonb_build_object('accountId', a.id, 'authUserId', a.auth_user_id, 'sgId', a.sg_id, 'rank', a.associate_rank, 'accountStatus', a.account_status, 'depth', chain.depth) order by chain.depth), '[]'::jsonb) into hierarchy from chain join public.accounts a on a.id = chain.account_id;

  insert into public.commission_calculations (booking_id, direct_seller_account_id, commission_base_paise, configuration_version, formula_version, hierarchy_snapshot, booking_snapshot, triggered_by_user_id)
  values (booking_row.id, seller.id, round(booking_row.booking_amount * 100), config_row.version, p_formula_version, hierarchy, jsonb_build_object('bookingId', booking_row.id, 'customerDetails', booking_row.customer_details, 'bookingDetails', booking_row.booking_details, 'finalAgreedPricePaise', booking_row.final_agreed_price_paise, 'eligiblePaymentPaise', round(booking_row.booking_amount * 100)), p_actor_user_id) returning id into calculation_id;

  insert into public.commission_entitlements (calculation_id, beneficiary_account_id, beneficiary_rank, commission_type, rate_bps, amount_paise, status)
  values (calculation_id, seller.id, seller.associate_rank, 'DIRECT', round(direct_rate * 100), round(booking_row.booking_amount * direct_rate), 'GENERATED');

  with recursive chain as (
    select r.parent_account_id account_id, 1 depth from public.associate_relationships r where r.child_account_id = seller.id and r.relationship_status = 'ACTIVE'
    union all
    select r.parent_account_id, chain.depth + 1 from public.associate_relationships r join chain on chain.account_id = r.child_account_id where r.relationship_status = 'ACTIVE' and chain.depth < 100
  )
  insert into public.commission_entitlements (calculation_id, beneficiary_account_id, beneficiary_rank, commission_type, rate_bps, amount_paise, status, hold_reason)
  select calculation_id, case when a.account_status = 'ACTIVE' and nullif(config_row.configuration->'leadershipRates'->>a.associate_rank::text, '') is not null then a.id else null end, a.associate_rank, 'LEADERSHIP', nullif(config_row.configuration->'leadershipRates'->>a.associate_rank::text, '')::numeric * 100, case when nullif(config_row.configuration->'leadershipRates'->>a.associate_rank::text, '') is not null then round(booking_row.booking_amount * nullif(config_row.configuration->'leadershipRates'->>a.associate_rank::text, '')::numeric) else 0 end, case when a.account_status <> 'ACTIVE' then 'ON_HOLD' when nullif(config_row.configuration->'leadershipRates'->>a.associate_rank::text, '') is null then 'RETAINED_BY_COMPANY' else 'GENERATED' end, case when a.account_status <> 'ACTIVE' then 'Upline account is not active' when nullif(config_row.configuration->'leadershipRates'->>a.associate_rank::text, '') is null then 'No approved leadership rate for upline rank' end
  from chain join public.accounts a on a.id = chain.account_id;
  return calculation_id;
exception when unique_violation then raise exception 'COMMISSION_ALREADY_GENERATED';
end; $$;
