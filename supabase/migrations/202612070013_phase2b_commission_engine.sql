-- Phase 2B: direct and leadership commission generation.
alter table public.customer_bookings
  add column if not exists final_agreed_price_paise bigint,
  add constraint customer_bookings_final_price_non_negative check (final_agreed_price_paise is null or final_agreed_price_paise >= 0);

alter table public.commission_calculations
  add column if not exists direct_seller_account_id uuid references public.accounts(id) on delete restrict,
  add column if not exists booking_snapshot jsonb not null default '{}'::jsonb;
create index if not exists commission_calculations_seller_idx on public.commission_calculations(direct_seller_account_id, calculated_at desc);

create or replace function public.generate_commission_calculation(
  p_booking_id uuid,
  p_configuration_version text,
  p_formula_version text,
  p_actor_user_id uuid
) returns uuid language plpgsql security definer set search_path = public as $$
declare
  booking_row public.customer_bookings%rowtype;
  seller public.accounts%rowtype;
  config_row public.financial_configurations%rowtype;
  calculation_id uuid;
  direct_rate numeric;
  hierarchy jsonb;
  parent_count integer;
  inactive_count integer;
begin
  select * into booking_row from public.customer_bookings where id = p_booking_id;
  if not found then raise exception 'BOOKING_NOT_FOUND'; end if;
  if booking_row.booking_status <> 'APPROVED' or booking_row.payment_status <> 'VERIFIED' then raise exception 'BOOKING_NOT_QUALIFIED'; end if;
  if booking_row.final_agreed_price_paise is null or booking_row.final_agreed_price_paise <= 0 then raise exception 'FINAL_PRICE_REQUIRED'; end if;

  select * into seller from public.accounts where id = booking_row.associate_account_id;
  if not found or seller.account_type <> 'ASSOCIATE' or seller.associate_rank is null then raise exception 'DIRECT_SELLER_INVALID'; end if;
  if seller.account_status <> 'ACTIVE' then raise exception 'DIRECT_SELLER_NOT_ACTIVE'; end if;

  select * into config_row from public.financial_configurations where version = p_configuration_version and status = 'ACTIVE';
  if not found then raise exception 'CONFIGURATION_NOT_ACTIVE'; end if;
  direct_rate := nullif(config_row.configuration->'directRates'->>seller.associate_rank::text, '')::numeric;
  if direct_rate is null then raise exception 'DIRECT_RATE_NOT_APPROVED'; end if;

  with recursive chain as (
    select r.parent_account_id as account_id, 1 as depth
    from public.associate_relationships r
    where r.child_account_id = seller.id and r.relationship_status = 'ACTIVE'
    union all
    select r.parent_account_id, chain.depth + 1
    from public.associate_relationships r join chain on chain.account_id = r.child_account_id
    where r.relationship_status = 'ACTIVE'
  ) select count(*) into parent_count from chain;

  with recursive chain as (
    select r.parent_account_id as account_id, 1 as depth
    from public.associate_relationships r
    where r.child_account_id = seller.id and r.relationship_status = 'ACTIVE'
    union all
    select r.parent_account_id, chain.depth + 1
    from public.associate_relationships r join chain on chain.account_id = r.child_account_id
    where r.relationship_status = 'ACTIVE'
  ) select count(*) into inactive_count from chain join public.accounts a on a.id = chain.account_id where a.account_status <> 'ACTIVE';
  if inactive_count > 0 then raise exception 'INACTIVE_UPLINE_POLICY_PENDING'; end if;

  with recursive chain as (
    select r.parent_account_id as account_id, 1 as depth
    from public.associate_relationships r
    where r.child_account_id = seller.id and r.relationship_status = 'ACTIVE'
    union all
    select r.parent_account_id, chain.depth + 1
    from public.associate_relationships r join chain on chain.account_id = r.child_account_id
    where r.relationship_status = 'ACTIVE'
  ) select coalesce(jsonb_agg(jsonb_build_object('accountId', a.id, 'authUserId', a.auth_user_id, 'sgId', a.sg_id, 'rank', a.associate_rank, 'depth', chain.depth) order by chain.depth), '[]'::jsonb)
    into hierarchy from chain join public.accounts a on a.id = chain.account_id;

  insert into public.commission_calculations (booking_id, direct_seller_account_id, commission_base_paise, configuration_version, formula_version, hierarchy_snapshot, booking_snapshot, triggered_by_user_id)
  values (booking_row.id, seller.id, booking_row.final_agreed_price_paise, config_row.version, p_formula_version, hierarchy, jsonb_build_object('bookingId', booking_row.id, 'customerDetails', booking_row.customer_details, 'bookingDetails', booking_row.booking_details, 'finalAgreedPricePaise', booking_row.final_agreed_price_paise), p_actor_user_id)
  returning id into calculation_id;

  insert into public.commission_entitlements (calculation_id, beneficiary_account_id, beneficiary_rank, commission_type, rate_bps, amount_paise)
  values (calculation_id, seller.id, seller.associate_rank, 'DIRECT', round(direct_rate * 100), round(booking_row.final_agreed_price_paise * direct_rate / 100));

  with recursive chain as (
    select r.parent_account_id as account_id, 1 as depth
    from public.associate_relationships r
    where r.child_account_id = seller.id and r.relationship_status = 'ACTIVE'
    union all
    select r.parent_account_id, chain.depth + 1
    from public.associate_relationships r join chain on chain.account_id = r.child_account_id
    where r.relationship_status = 'ACTIVE'
  )
  insert into public.commission_entitlements (calculation_id, beneficiary_account_id, beneficiary_rank, commission_type, rate_bps, amount_paise)
  select calculation_id, a.id, a.associate_rank, 'LEADERSHIP', round(nullif(config_row.configuration->'leadershipRates'->>a.associate_rank::text, '')::numeric * 100), round(booking_row.final_agreed_price_paise * nullif(config_row.configuration->'leadershipRates'->>a.associate_rank::text, '')::numeric / 100)
  from chain join public.accounts a on a.id = chain.account_id
  where nullif(config_row.configuration->'leadershipRates'->>a.associate_rank::text, '') is not null;

  return calculation_id;
exception when unique_violation then
  raise exception 'COMMISSION_ALREADY_GENERATED';
end; $$;
revoke all on function public.generate_commission_calculation(uuid, text, text, uuid) from public, anon, authenticated;
grant execute on function public.generate_commission_calculation(uuid, text, text, uuid) to service_role;
