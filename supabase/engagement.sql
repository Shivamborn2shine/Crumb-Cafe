-- ============================================================================
-- OneScan360 engagement engine: dining sessions, one running bill, rewards, check-ins, customers.
-- Run AFTER schema.sql. Safe to re-run. Nothing here is specific to one cafe: every amount, message
-- and rule is a row in engagement_settings, edited from /counter → Rewards.
-- All reward rules and all money are decided here, never in the browser.
-- ============================================================================

-- 1. Settings (public read: it holds no secrets) --------------------------------
create table if not exists public.engagement_settings (
  id integer primary key default 1 check (id = 1),
  welcome_enabled boolean not null default false,
  welcome_paise integer not null default 2000 check (welcome_paise between 0 and 100000),
  welcome_min_paise integer not null default 14900 check (welcome_min_paise >= 0),
  welcome_headline text not null default 'New here? Unlock a welcome treat on this order.' check (char_length(welcome_headline) <= 120),
  rewards_from date,
  rewards_until date,
  promo_enabled boolean not null default false,
  promo_label text not null default 'Today''s offer' check (char_length(promo_label) between 1 and 40),
  promo_paise integer not null default 1000 check (promo_paise between 0 and 100000),
  promo_min_paise integer not null default 29900 check (promo_min_paise >= 0),
  dining_enabled boolean not null default false,
  dining_paise integer not null default 1000 check (dining_paise between 0 and 100000),
  dining_min_paise integer not null default 0 check (dining_min_paise >= 0),
  loyalty_enabled boolean not null default false,
  loyalty_visits integer not null default 5 check (loyalty_visits between 2 and 50),
  loyalty_paise integer not null default 5000 check (loyalty_paise between 0 and 100000),
  max_discount_pct integer not null default 30 check (max_discount_pct between 0 and 100),
  tax_pct numeric(5,2) not null default 0 check (tax_pct between 0 and 30),
  tax_label text not null default 'Taxes' check (char_length(tax_label) between 1 and 30),
  instagram_enabled boolean not null default true,
  instagram_url text not null default '' check (instagram_url = '' or instagram_url ~ '^https://(www\.)?instagram\.com/[A-Za-z0-9._]+/?$'),
  instagram_text text not null default 'You''re part of the family now. See new launches first.' check (char_length(instagram_text) <= 160),
  checkin_enabled boolean not null default true,
  checkin_minutes integer not null default 12 check (checkin_minutes between 1 and 120),
  msg_checkin text not null default 'How''s your meal going, {name}? Tell us in 20 seconds: {link}' check (char_length(msg_checkin) between 1 and 600),
  msg_welcome text not null default 'Welcome to {cafe}! {amount} off is unlocked. Go back to your tray: {link}' check (char_length(msg_welcome) between 1 and 600),
  msg_returning text not null default 'Welcome back to {cafe}! The welcome treat is for first visits, but your order updates are on. Your tray: {link}' check (char_length(msg_returning) between 1 and 600),
  msg_receipt text not null default 'Thank you for visiting {cafe}! You paid {total}. Your receipt: {link}' check (char_length(msg_receipt) between 1 and 600),
  updated_at timestamptz not null default now()
);
insert into public.engagement_settings (id) values (1) on conflict (id) do nothing;

-- 2. Customers: built from paid visits, one row per mobile -----------------------
create table if not exists public.customers (
  mobile text primary key check (mobile ~ '^[6-9][0-9]{9}$'),
  name text not null default '',
  wa_verified boolean not null default false,
  marketing_consent boolean not null default false,
  marketing_consent_at timestamptz,
  opted_out boolean not null default false,
  completed_visits integer not null default 0,
  lifetime_paise bigint not null default 0,
  loyalty_used integer not null default 0,
  first_visit date,
  last_visit date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Dining sessions -------------------------------------------------------------
-- The id is an unguessable UUID and acts as the guest's private key to their own bill.
create table if not exists public.dining_sessions (
  id uuid primary key default gen_random_uuid(),
  status text not null default 'open' check (status in ('open', 'closed')),
  order_type text not null default 'dine_in' check (order_type in ('dine_in', 'takeaway')),
  table_no text not null default '',
  customer_name text not null default '',
  mobile text not null default '',
  wa_verified boolean not null default false,
  wa_updates boolean not null default false,
  claim_code text unique,
  claim_status text not null default 'none' check (claim_status in ('none', 'pending', 'granted', 'returning', 'off')),
  claim_expires_at timestamptz,
  tray jsonb not null default '{}'::jsonb,
  assist_at timestamptz,
  bill_at timestamptz,
  served_at timestamptz,
  checkin_due_at timestamptz,
  checkin_sent_at timestamptz,
  receipt_sent_at timestamptz,
  payment_method text not null default 'pending' check (payment_method in ('pending', 'cash', 'upi')),
  payment_reference text not null default '',
  final_bill jsonb,
  ip_hash text not null default '',
  created_at timestamptz not null default now(),
  closed_at timestamptz
);
alter table public.orders add column if not exists session_id uuid references public.dining_sessions (id) on delete set null;
create index if not exists orders_session_idx on public.orders (session_id) where session_id is not null;
create index if not exists sessions_open_idx on public.dining_sessions (created_at desc) where status = 'open';
create index if not exists sessions_checkin_idx on public.dining_sessions (checkin_due_at) where checkin_sent_at is null;
create index if not exists sessions_ip_idx on public.dining_sessions (ip_hash, created_at desc);

-- A fully discounted order share may be 0, so the bill still adds up in the reports.
alter table public.orders drop constraint if exists orders_total_paise_check;
alter table public.orders add constraint orders_total_paise_check check (total_paise >= 0);

-- 4. Every change to a bill, with its reason. Rows are voided, never deleted. ------
create table if not exists public.session_adjustments (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.dining_sessions (id) on delete cascade,
  kind text not null check (kind in ('welcome', 'dining', 'loyalty', 'complimentary', 'merchant')),
  label text not null,
  reason text not null default '',
  amount_paise integer not null check (amount_paise <> 0), -- negative = extra charge
  min_paise integer not null default 0,
  mobile text not null default '',
  menu_item_id text references public.menu_items (id),
  created_by uuid,
  created_at timestamptz not null default now(),
  voided_at timestamptz,
  void_reason text not null default '',
  settled_at timestamptz,
  check (amount_paise > 0 or kind = 'merchant')
);
create index if not exists adj_session_idx on public.session_adjustments (session_id);
-- Database-level guards against double redemption, whatever the app does:
create unique index if not exists adj_one_per_session on public.session_adjustments (session_id, kind)
  where voided_at is null and kind in ('welcome', 'dining', 'loyalty');
create unique index if not exists adj_welcome_once on public.session_adjustments (mobile)
  where kind = 'welcome' and voided_at is null;
create unique index if not exists adj_loyalty_one_open on public.session_adjustments (mobile)
  where kind = 'loyalty' and voided_at is null and settled_at is null;

-- 5. Private feedback tied to the visit -------------------------------------------
create table if not exists public.session_feedback (
  session_id uuid primary key references public.dining_sessions (id) on delete cascade,
  overall integer not null check (overall between 1 and 5),
  service integer check (service between 1 and 5),
  items jsonb not null default '[]'::jsonb,
  message text not null default '' check (char_length(message) <= 1000),
  created_at timestamptz not null default now()
);

-- 6. Locks ------------------------------------------------------------------------
create or replace function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.staff_users su where su.user_id = (select auth.uid()) and su.role = 'admin');
$$;
revoke all on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated, service_role;

do $$
declare t text;
begin
  foreach t in array array['engagement_settings','customers','dining_sessions','session_adjustments','session_feedback'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant select on public.%I to authenticated, service_role', t);
    if t <> 'engagement_settings' then
      execute format('drop policy if exists "%s_staff_read" on public.%I', t, t);
      execute format('create policy "%s_staff_read" on public.%I for select to authenticated using ((select private.is_staff()))', t, t);
    end if;
  end loop;
end $$;
grant select on public.engagement_settings to anon;
grant update on public.engagement_settings to authenticated;
drop policy if exists "engagement_public_read" on public.engagement_settings;
create policy "engagement_public_read" on public.engagement_settings for select to anon, authenticated using (true);
drop policy if exists "engagement_admin_update" on public.engagement_settings;
create policy "engagement_admin_update" on public.engagement_settings for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- 7. The bill. The one place where a total is worked out. ----------------------------
create or replace function private.session_bill(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  s public.dining_sessions%rowtype;
  c public.engagement_settings%rowtype;
  a record;
  v_sub integer; v_left integer; v_cap integer; v_apply integer;
  v_disc integer := 0; v_charge integer := 0; v_tax integer; v_total integer;
  v_lines jsonb := '[]'::jsonb;
  v_today date := (now() at time zone 'Asia/Kolkata')::date;
begin
  select * into s from public.dining_sessions where id = p_id;
  if not found then return null; end if;
  if s.final_bill is not null then return s.final_bill; end if;
  select * into c from public.engagement_settings where id = 1;

  select coalesce(sum(oi.unit_price_paise * oi.qty), 0)::integer into v_sub
  from public.orders o join public.order_items oi on oi.order_id = o.id
  where o.session_id = p_id and o.status <> 'cancelled';

  v_left := v_sub;
  v_cap := floor(v_sub * c.max_discount_pct / 100.0)::integer; -- limits automatic rewards, not staff decisions

  for a in
    select x.* from (
      select adj.id, adj.kind, adj.label, adj.reason, adj.amount_paise, adj.min_paise, adj.created_at,
        case adj.kind when 'complimentary' then 1 when 'merchant' then 2 when 'welcome' then 3 when 'dining' then 5 else 6 end as pos
      from public.session_adjustments adj where adj.session_id = p_id and adj.voided_at is null
      union all
      select null, 'promo', c.promo_label, 'Offer on now', c.promo_paise, c.promo_min_paise, now(), 4
      where c.promo_enabled and c.promo_paise > 0 and v_sub > 0
        and (c.rewards_from is null or v_today >= c.rewards_from) and (c.rewards_until is null or v_today <= c.rewards_until)
    ) x order by x.pos, x.created_at
  loop
    if a.amount_paise < 0 then
      v_apply := a.amount_paise; v_charge := v_charge - a.amount_paise;
    elsif v_sub < a.min_paise or v_sub = 0 then
      v_apply := 0;
    else
      v_apply := least(a.amount_paise, v_left);
      if a.kind not in ('complimentary', 'merchant') then
        v_apply := least(v_apply, v_cap); v_cap := v_cap - v_apply;
      end if;
      v_left := v_left - v_apply; v_disc := v_disc + v_apply;
    end if;
    v_lines := v_lines || jsonb_build_object('id', a.id, 'kind', a.kind, 'label', a.label, 'reason', a.reason,
      'amount_paise', a.amount_paise, 'applied_paise', v_apply, 'needs_paise', greatest(a.min_paise - v_sub, 0));
  end loop;

  v_tax := round((v_sub - v_disc + v_charge) * c.tax_pct / 100)::integer;
  v_total := v_sub - v_disc + v_charge + v_tax;
  return jsonb_build_object('subtotal_paise', v_sub, 'discount_paise', v_disc, 'charge_paise', v_charge,
    'tax_paise', v_tax, 'tax_label', c.tax_label, 'tax_pct', c.tax_pct, 'total_paise', v_total, 'lines', v_lines);
end $$;
revoke all on function private.session_bill(uuid) from public, anon, authenticated;

-- 8. What the guest's phone may see -----------------------------------------------------
create or replace function private.loyalty_ready(p_mobile text) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select c.loyalty_enabled and cu.completed_visits / c.loyalty_visits > cu.loyalty_used
    from public.customers cu, public.engagement_settings c where cu.mobile = p_mobile and c.id = 1), false);
$$;
revoke all on function private.loyalty_ready(text) from public, anon, authenticated;

create or replace function public.session_state(p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare s public.dining_sessions%rowtype; cu public.customers%rowtype; c public.engagement_settings%rowtype;
begin
  update public.orders set status = 'cancelled', cancel_reason = 'Auto-expired (not accepted within 15 min)', cancelled_at = now(), updated_at = now()
  where session_id = p_id and status = 'received' and expires_at <= now();
  select * into s from public.dining_sessions where id = p_id;
  if not found then return null; end if;
  select * into c from public.engagement_settings where id = 1;
  if s.wa_verified then select * into cu from public.customers where mobile = s.mobile; end if;
  return jsonb_build_object(
    'id', s.id, 'status', s.status, 'order_type', s.order_type, 'table_no', s.table_no,
    'customer_name', s.customer_name, 'wa_verified', s.wa_verified, 'wa_updates', s.wa_updates,
    'mobile_masked', case when s.mobile = '' then '' else '••••••' || right(s.mobile, 4) end,
    'claim_status', case when s.claim_status = 'pending' and s.claim_expires_at < now() then 'none' else s.claim_status end,
    'tray', s.tray, 'assist_at', s.assist_at, 'bill_at', s.bill_at, 'served_at', s.served_at,
    'created_at', s.created_at, 'closed_at', s.closed_at, 'payment_method', s.payment_method,
    'feedback_done', exists (select 1 from public.session_feedback f where f.session_id = s.id),
    'visits', case when s.wa_verified then coalesce(cu.completed_visits, 0) end,
    'loyalty_ready', s.wa_verified and private.loyalty_ready(s.mobile)
      and not exists (select 1 from public.session_adjustments a where a.session_id = s.id and a.kind = 'loyalty' and a.voided_at is null),
    'bill', private.session_bill(s.id),
    'orders', coalesce((select jsonb_agg(private.build_order_json(o.id, true) order by o.created_at) from public.orders o where o.session_id = s.id), '[]'::jsonb));
end $$;

-- 9. Guest actions: called only by our server (service_role) ---------------------------------
create or replace function public.session_start(p_order_type text, p_table text, p_ip_hash text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_table text := case when p_order_type = 'dine_in' then left(trim(coalesce(p_table, '')), 16) else '' end;
begin
  if (select count(*) from public.dining_sessions where ip_hash = p_ip_hash and p_ip_hash <> '' and created_at > now() - interval '1 hour') >= 40 then
    raise exception 'RATE_LIMITED';
  end if;
  -- Tidy up trays that never became an order.
  delete from public.dining_sessions d where d.status = 'open' and d.created_at < now() - interval '2 days'
    and not exists (select 1 from public.orders o where o.session_id = d.id);
  insert into public.dining_sessions (order_type, table_no, ip_hash)
  values (case when p_order_type = 'takeaway' then 'takeaway' else 'dine_in' end, v_table, coalesce(p_ip_hash, '')) returning id into v_id;
  return v_id;
end $$;

-- Gives this visit a one-time code for the guest to send from their own WhatsApp.
create or replace function public.session_claim(p_id uuid, p_tray jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare s public.dining_sessions%rowtype; v_code text;
begin
  select * into s from public.dining_sessions where id = p_id for update;
  if not found or s.status <> 'open' then raise exception 'SESSION_CLOSED'; end if;
  if s.wa_verified then raise exception 'ALREADY_CLAIMED'; end if;
  v_code := coalesce(s.claim_code, 'W' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 9)));
  update public.dining_sessions set claim_code = v_code, claim_status = 'pending', claim_expires_at = now() + interval '3 hours',
    tray = case when jsonb_typeof(p_tray) = 'object' and pg_column_size(p_tray) < 8000 then p_tray else tray end
  where id = p_id;
  return v_code;
end $$;

-- WhatsApp told us who sent the code. The number comes from WhatsApp, never from the browser.
create or replace function public.claim_verify(p_code text, p_mobile text, p_name text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare s public.dining_sessions%rowtype; c public.engagement_settings%rowtype; cu public.customers%rowtype;
  v_today date := (now() at time zone 'Asia/Kolkata')::date; v_result text := 'returning'; v_old record;
begin
  if p_mobile !~ '^[6-9][0-9]{9}$' then return jsonb_build_object('result', 'unsupported'); end if;
  select * into s from public.dining_sessions where claim_code = upper(trim(p_code)) for update;
  if not found or s.status <> 'open' or s.claim_expires_at < now() then return jsonb_build_object('result', 'unknown'); end if;
  if s.wa_verified then return jsonb_build_object('result', 'repeat', 'session_id', s.id); end if;
  select * into c from public.engagement_settings where id = 1;

  insert into public.customers (mobile, name, wa_verified) values (p_mobile, left(trim(coalesce(p_name, '')), 80), true)
  on conflict (mobile) do update set wa_verified = true, updated_at = now(),
    name = case when public.customers.name = '' then excluded.name else public.customers.name end;
  select * into cu from public.customers where mobile = p_mobile for update; -- one claim per number at a time

  if not (c.welcome_enabled and c.welcome_paise > 0
      and (c.rewards_from is null or v_today >= c.rewards_from) and (c.rewards_until is null or v_today <= c.rewards_until)) then
    v_result := 'off';
  elsif cu.completed_visits = 0 then
    -- An unused reward from a tray that never became a bill moves here instead of being lost.
    select a.id, a.session_id into v_old from public.session_adjustments a
    where a.mobile = p_mobile and a.kind = 'welcome' and a.voided_at is null for update;
    if v_old.id is null then
      v_result := 'granted';
    elsif not exists (select 1 from public.orders o where o.session_id = v_old.session_id and o.status <> 'cancelled') then
      update public.session_adjustments set voided_at = now(), void_reason = 'Moved to a newer visit' where id = v_old.id;
      v_result := 'granted';
    end if;
    if v_result = 'granted' then
      insert into public.session_adjustments (session_id, kind, label, reason, amount_paise, min_paise, mobile)
      values (s.id, 'welcome', 'Welcome reward', 'First visit, confirmed on WhatsApp', c.welcome_paise, c.welcome_min_paise, p_mobile);
    end if;
  end if;

  update public.dining_sessions set mobile = p_mobile, wa_verified = true, wa_updates = true, claim_status = v_result,
    customer_name = case when customer_name = '' then cu.name else customer_name end where id = s.id;
  update public.orders set wa_updates = true where session_id = s.id and status in ('received', 'preparing', 'ready');
  return jsonb_build_object('result', v_result, 'session_id', s.id, 'amount_paise', c.welcome_paise, 'name', cu.name);
end $$;

create or replace function public.session_order(
  p_id uuid, p_key uuid, p_name text, p_mobile text, p_order_type text, p_table text, p_note text, p_items jsonb, p_ip_hash text, p_consent boolean
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare s public.dining_sessions%rowtype; v_order jsonb; v_name text; v_mobile text;
begin
  select * into s from public.dining_sessions where id = p_id for update; -- also holds off a bill being closed
  if not found then raise exception 'SESSION_CLOSED'; end if;
  if s.status <> 'open' then
    if exists (select 1 from public.orders where idempotency_key = p_key and session_id = p_id) then return public.session_state(p_id); end if;
    raise exception 'SESSION_CLOSED';
  end if;
  v_mobile := case when s.wa_verified then s.mobile else trim(coalesce(p_mobile, '')) end;
  v_name := coalesce(nullif(trim(coalesce(p_name, '')), ''), nullif(s.customer_name, ''), 'Guest');
  v_order := public.place_order(p_key, v_name, v_mobile, p_order_type, p_table, p_note, p_items, p_ip_hash, false, coalesce(p_consent, false));
  update public.orders set session_id = p_id, wa_updates = wa_updates or s.wa_updates
  where id = (v_order ->> 'id')::uuid and session_id is null;
  update public.dining_sessions set order_type = p_order_type, table_no = coalesce(v_order ->> 'table_no', ''),
    customer_name = case when v_name = 'Guest' then customer_name else v_name end, mobile = v_mobile, tray = '{}'::jsonb, bill_at = null
  where id = p_id;
  if coalesce(p_consent, false) then
    insert into public.customers (mobile, name, marketing_consent, marketing_consent_at) values (v_mobile, case when v_name = 'Guest' then '' else v_name end, true, now())
    on conflict (mobile) do update set marketing_consent = true, marketing_consent_at = coalesce(public.customers.marketing_consent_at, now()), updated_at = now();
  end if;
  return public.session_state(p_id);
end $$;

create or replace function public.session_request(p_id uuid, p_kind text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if p_kind not in ('assist', 'bill') then raise exception 'INVALID_INPUT'; end if;
  update public.dining_sessions set assist_at = case when p_kind = 'assist' then coalesce(assist_at, now()) else assist_at end,
    bill_at = case when p_kind = 'bill' then coalesce(bill_at, now()) else bill_at end
  where id = p_id and status = 'open' and exists (select 1 from public.orders o where o.session_id = p_id and o.status <> 'cancelled');
  if not found then raise exception 'SESSION_CLOSED'; end if;
  return public.session_state(p_id);
end $$;

create or replace function public.session_redeem_loyalty(p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare s public.dining_sessions%rowtype; c public.engagement_settings%rowtype;
begin
  select * into s from public.dining_sessions where id = p_id for update;
  if not found or s.status <> 'open' then raise exception 'SESSION_CLOSED'; end if;
  if not s.wa_verified then raise exception 'NOT_ELIGIBLE'; end if; -- a typed number proves nothing
  perform 1 from public.customers where mobile = s.mobile for update;
  if not private.loyalty_ready(s.mobile) then raise exception 'NOT_ELIGIBLE'; end if;
  select * into c from public.engagement_settings where id = 1;
  begin
    insert into public.session_adjustments (session_id, kind, label, reason, amount_paise, mobile)
    values (p_id, 'loyalty', 'Loyalty reward', c.loyalty_visits || ' visits completed', c.loyalty_paise, s.mobile);
  exception when unique_violation then raise exception 'NOT_ELIGIBLE'; end;
  return public.session_state(p_id);
end $$;

-- The reward depends only on answering. The scores are never looked at.
create or replace function public.session_feedback_submit(p_id uuid, p_overall integer, p_service integer, p_items jsonb, p_message text, p_lang text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare s public.dining_sessions%rowtype; c public.engagement_settings%rowtype; v_items jsonb; v_text text; v_msg text := left(trim(coalesce(p_message, '')), 700);
  v_today date := (now() at time zone 'Asia/Kolkata')::date;
begin
  select * into s from public.dining_sessions where id = p_id for update;
  if not found then raise exception 'SESSION_CLOSED'; end if;
  if s.closed_at < now() - interval '3 days' then raise exception 'SESSION_CLOSED'; end if;
  if p_overall is null or p_overall not between 1 and 5 or (p_service is not null and p_service not between 1 and 5) then raise exception 'INVALID_INPUT'; end if;
  if not exists (select 1 from public.orders o where o.session_id = p_id and (o.served_at is not null or o.status in ('ready', 'completed'))) then raise exception 'NOT_SERVED'; end if;
  -- Keep ratings only for dishes that are really on this bill.
  select coalesce(jsonb_agg(jsonb_build_object('id', q.menu_item_id, 'name', q.name, 'rating', q.rating)), '[]'::jsonb),
         string_agg(q.name || ' ' || q.rating || '/5', ', ')
  into v_items, v_text from (
    select distinct on (oi.menu_item_id) oi.menu_item_id, oi.name_snapshot as name, (i ->> 'rating')::integer as rating
    from jsonb_array_elements(case when jsonb_typeof(p_items) = 'array' then p_items else '[]'::jsonb end) i
    join public.order_items oi on oi.menu_item_id = i ->> 'id'
    join public.orders o on o.id = oi.order_id and o.session_id = p_id and o.status <> 'cancelled'
    where i ->> 'rating' ~ '^[1-5]$'
  ) q;
  insert into public.session_feedback (session_id, overall, service, items, message) values (p_id, p_overall, p_service, v_items, v_msg)
  on conflict (session_id) do nothing;
  if not found then return public.session_state(p_id); end if;
  insert into public.feedback (categories, score, message, lang) values (array['dining'], p_overall,
    left(concat_ws(' · ', nullif(s.table_no, ''), nullif(s.customer_name, ''), case when p_service is not null then 'Service ' || p_service || '/5' end, v_text, nullif(v_msg, '')), 1000),
    case when p_lang in ('hi', 'hinglish') then p_lang else 'en' end);
  select * into c from public.engagement_settings where id = 1;
  if c.dining_enabled and c.dining_paise > 0 and s.status = 'open'
    and (c.rewards_from is null or v_today >= c.rewards_from) and (c.rewards_until is null or v_today <= c.rewards_until) then
    insert into public.session_adjustments (session_id, kind, label, reason, amount_paise, min_paise, mobile)
    values (p_id, 'dining', 'Thank-you reward', 'Shared private feedback', c.dining_paise, c.dining_min_paise, s.mobile) on conflict do nothing;
  end if;
  return public.session_state(p_id);
end $$;

-- 10. Messages ----------------------------------------------------------------------------
-- Hands out each due check-in exactly once, even if two counters ask at the same moment.
create or replace function public.engage_due() returns table (id uuid, mobile text, name text, message text)
language sql security definer set search_path = '' as $$
  update public.dining_sessions d set checkin_sent_at = now()
  from public.engagement_settings c
  where c.id = 1 and d.id in (
    select x.id from public.dining_sessions x
    where x.status = 'open' and x.checkin_sent_at is null and x.checkin_due_at <= now() and x.checkin_due_at > now() - interval '45 minutes'
      and x.mobile <> '' and not exists (select 1 from public.session_feedback f where f.session_id = x.id)
      and (x.wa_updates or exists (select 1 from public.orders o where o.session_id = x.id and o.wa_updates))
      and not exists (select 1 from public.customers cu where cu.mobile = x.mobile and cu.opted_out)
      and (select e.checkin_enabled from public.engagement_settings e where e.id = 1)
    order by x.checkin_due_at limit 10 for update skip locked)
  returning d.id, d.mobile, d.customer_name, c.msg_checkin;
$$;

create or replace function public.wa_preference(p_mobile text, p_opt_out boolean) returns void
language sql security definer set search_path = '' as $$
  update public.customers set opted_out = p_opt_out, updated_at = now(), marketing_consent = not p_opt_out,
    marketing_consent_at = case when p_opt_out then marketing_consent_at else now() end where mobile = p_mobile;
$$;

create or replace function public.session_receipt(p_id uuid) returns jsonb
language sql security definer set search_path = '' as $$
  update public.dining_sessions d set receipt_sent_at = now() from public.engagement_settings c
  where d.id = p_id and c.id = 1 and d.status = 'closed' and d.receipt_sent_at is null and d.mobile <> ''
    and (d.wa_updates or exists (select 1 from public.orders o where o.session_id = d.id and o.wa_updates))
    and not exists (select 1 from public.customers cu where cu.mobile = d.mobile and cu.opted_out)
  returning jsonb_build_object('mobile', d.mobile, 'name', d.customer_name, 'message', c.msg_receipt, 'total_paise', (d.final_bill ->> 'total_paise')::integer);
$$;

do $$
declare f text;
begin
  foreach f in array array['session_state(uuid)','session_start(text,text,text)','session_claim(uuid,jsonb)','claim_verify(text,text,text)',
    'session_order(uuid,uuid,text,text,text,text,text,jsonb,text,boolean)','session_request(uuid,text)','session_redeem_loyalty(uuid)',
    'session_feedback_submit(uuid,integer,integer,jsonb,text,text)','engage_due()','wa_preference(text,boolean)','session_receipt(uuid)'] loop
    execute 'revoke all on function public.' || f || ' from public, anon, authenticated';
    execute 'grant execute on function public.' || f || ' to service_role';
  end loop;
end $$;

-- 11. Counter actions: signed-in staff only ---------------------------------------------------
create or replace function private.need_staff() returns void
language plpgsql stable security definer set search_path = '' as $$
begin if not coalesce(private.is_staff(), false) then raise exception 'UNAUTHORIZED'; end if; end $$;
revoke all on function private.need_staff() from public, anon, authenticated;

create or replace function private.staff_session(p_id uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', s.id, 'status', s.status, 'order_type', s.order_type, 'table_no', s.table_no, 'customer_name', s.customer_name,
    'mobile', s.mobile, 'wa_verified', s.wa_verified, 'assist_at', s.assist_at, 'bill_at', s.bill_at, 'served_at', s.served_at,
    'checkin_sent_at', s.checkin_sent_at, 'created_at', s.created_at, 'closed_at', s.closed_at,
    'payment_method', s.payment_method, 'payment_reference', s.payment_reference, 'bill', private.session_bill(s.id),
    'visits', coalesce((select cu.completed_visits from public.customers cu where cu.mobile = s.mobile), 0),
    'feedback', (select jsonb_build_object('overall', f.overall, 'service', f.service, 'items', f.items, 'message', f.message) from public.session_feedback f where f.session_id = s.id),
    'orders', (select jsonb_agg(private.build_order_json(o.id, false) order by o.created_at) from public.orders o where o.session_id = s.id))
  from public.dining_sessions s where s.id = p_id;
$$;
revoke all on function private.staff_session(uuid) from public, anon, authenticated;

create or replace function public.staff_sessions() returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform private.need_staff();
  return coalesce((select jsonb_agg(private.staff_session(q.id) order by q.closed_at desc nulls first, q.created_at) from (
    select s.id, s.closed_at, s.created_at from public.dining_sessions s
    where (s.status = 'open' and exists (select 1 from public.orders o where o.session_id = s.id and o.status <> 'cancelled'))
       or (s.status = 'closed' and s.closed_at > now() - interval '18 hours')
    order by s.closed_at desc nulls first limit 80) q), '[]'::jsonb);
end $$;

create or replace function public.staff_serve_order(p_order uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_sid uuid;
begin
  perform private.need_staff();
  update public.orders set served_at = coalesce(served_at, now()), updated_at = now() where id = p_order and status = 'ready' returning session_id into v_sid;
  if not found then raise exception 'NOT_READY'; end if;
  update public.dining_sessions d set served_at = coalesce(d.served_at, now()),
    checkin_due_at = coalesce(d.checkin_due_at, now() + make_interval(mins => c.checkin_minutes))
  from public.engagement_settings c where d.id = v_sid and c.id = 1;
end $$;

create or replace function public.staff_adjust(p_id uuid, p_kind text, p_amount_paise integer, p_reason text, p_menu_item text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare s public.dining_sessions%rowtype; m record; v_reason text := left(trim(coalesce(p_reason, '')), 120);
begin
  perform private.need_staff();
  select * into s from public.dining_sessions where id = p_id for update;
  if not found or s.status <> 'open' then raise exception 'SESSION_CLOSED'; end if;
  if v_reason = '' then raise exception 'REASON_REQUIRED'; end if;
  if p_kind = 'complimentary' then
    -- Free item: it must be on the bill, and can be given free at most as many times as it was ordered.
    select oi.name_snapshot as name, max(oi.unit_price_paise) as price, sum(oi.qty) as qty into m
    from public.order_items oi join public.orders o on o.id = oi.order_id
    where o.session_id = p_id and o.status <> 'cancelled' and oi.menu_item_id = p_menu_item group by oi.name_snapshot;
    if m.name is null or (select count(*) from public.session_adjustments a where a.session_id = p_id and a.kind = 'complimentary'
      and a.menu_item_id = p_menu_item and a.voided_at is null) >= m.qty then raise exception 'NOT_ON_BILL'; end if;
    insert into public.session_adjustments (session_id, kind, label, reason, amount_paise, mobile, menu_item_id, created_by)
    values (p_id, 'complimentary', 'Free: ' || m.name, v_reason, m.price, s.mobile, p_menu_item, (select auth.uid()));
  elsif p_kind = 'merchant' then
    if p_amount_paise is null or p_amount_paise = 0 or abs(p_amount_paise) > 1000000 then raise exception 'INVALID_INPUT'; end if;
    insert into public.session_adjustments (session_id, kind, label, reason, amount_paise, mobile, created_by)
    values (p_id, 'merchant', case when p_amount_paise > 0 then 'Discount' else 'Extra charge' end, v_reason, p_amount_paise, s.mobile, (select auth.uid()));
  else raise exception 'INVALID_INPUT'; end if;
  return private.staff_session(p_id);
end $$;

create or replace function public.staff_void_adjustment(p_adj uuid, p_reason text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_sid uuid;
begin
  perform private.need_staff();
  update public.session_adjustments a set voided_at = now(), void_reason = left(trim(coalesce(p_reason, '')), 120)
  from public.dining_sessions s where a.id = p_adj and a.voided_at is null and s.id = a.session_id and s.status = 'open' returning a.session_id into v_sid;
  if v_sid is null then raise exception 'SESSION_CLOSED'; end if;
  return private.staff_session(v_sid);
end $$;

create or replace function public.staff_clear_request(p_id uuid, p_kind text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.need_staff();
  update public.dining_sessions set assist_at = case when p_kind = 'assist' then null else assist_at end,
    bill_at = case when p_kind = 'bill' then null else bill_at end where id = p_id and status = 'open';
end $$;

-- Adds one paid visit to the customer's history. Several bills on the same day count as one visit.
create or replace function private.record_visit(p_mobile text, p_name text, p_paise bigint, p_consent boolean, p_day date) returns void
language sql security definer set search_path = '' as $$
  insert into public.customers as cu (mobile, name, completed_visits, lifetime_paise, first_visit, last_visit, marketing_consent, marketing_consent_at)
  select p_mobile, coalesce(p_name, ''), 1, p_paise, p_day, p_day, coalesce(p_consent, false), case when p_consent then now() end
  where p_mobile ~ '^[6-9][0-9]{9}$'
  on conflict (mobile) do update set
    name = case when excluded.name in ('', 'Guest', 'Walk-in') then cu.name else excluded.name end,
    completed_visits = cu.completed_visits + case when cu.last_visit is null or p_day > cu.last_visit then 1 else 0 end,
    lifetime_paise = cu.lifetime_paise + excluded.lifetime_paise,
    first_visit = least(coalesce(cu.first_visit, p_day), p_day), last_visit = greatest(coalesce(cu.last_visit, p_day), p_day), updated_at = now();
$$;
revoke all on function private.record_visit(text, text, bigint, boolean, date) from public, anon, authenticated;

create or replace function public.staff_settle(p_id uuid, p_method text, p_reference text, p_expected_paise integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare s public.dining_sessions%rowtype; b jsonb; o record; v_total integer; v_sub integer; v_left integer; v_share integer; v_n integer; v_i integer := 0;
  v_loyalty integer;
begin
  perform private.need_staff();
  if p_method not in ('cash', 'upi') then raise exception 'INVALID_INPUT'; end if;
  select * into s from public.dining_sessions where id = p_id for update;
  if not found then raise exception 'SESSION_CLOSED'; end if;
  if s.status = 'closed' then return private.staff_session(p_id); end if;
  if exists (select 1 from public.orders where session_id = p_id and status in ('received', 'preparing')) then raise exception 'ORDERS_OPEN'; end if;
  b := private.session_bill(p_id);
  v_total := (b ->> 'total_paise')::integer; v_sub := (b ->> 'subtotal_paise')::integer;
  if v_sub <= 0 then raise exception 'EMPTY_BILL'; end if;
  if p_expected_paise is distinct from v_total then raise exception 'BILL_CHANGED'; end if; -- the guest and staff must have seen this total

  -- Share the final total across the orders so daily reports add up to the money received.
  select count(*) into v_n from public.orders where session_id = p_id and status <> 'cancelled';
  v_left := v_total;
  for o in select x.id, x.status, (select sum(oi.unit_price_paise * oi.qty) from public.order_items oi where oi.order_id = x.id)::integer as sub
    from public.orders x where x.session_id = p_id and x.status <> 'cancelled' order by x.created_at
  loop
    v_i := v_i + 1;
    v_share := case when v_i = v_n then v_left else floor(v_total::numeric * o.sub / v_sub)::integer end;
    v_left := v_left - v_share;
    update public.orders set subtotal_paise = o.sub, discount_paise = greatest(o.sub - v_share, 0), total_paise = v_share,
      perk_label = case when o.sub > v_share then 'Bill rewards' else '' end, status = 'completed', completed_at = coalesce(completed_at, now()),
      payment_status = 'paid', payment_method = p_method, payment_reference = left(trim(coalesce(p_reference, '')), 60), updated_at = now()
    where id = o.id;
  end loop;

  -- A reward that never reached its minimum was not used, so it is not kept as redeemed.
  update public.session_adjustments a set voided_at = now(), void_reason = 'Minimum not reached'
  where a.session_id = p_id and a.voided_at is null and a.amount_paise > 0
    and exists (select 1 from jsonb_array_elements(b -> 'lines') l where l ->> 'id' = a.id::text and (l ->> 'applied_paise')::integer = 0);
  update public.session_adjustments set settled_at = now() where session_id = p_id and voided_at is null;
  select count(*) into v_loyalty from public.session_adjustments where session_id = p_id and kind = 'loyalty' and voided_at is null;

  update public.dining_sessions set status = 'closed', closed_at = now(), payment_method = p_method,
    payment_reference = left(trim(coalesce(p_reference, '')), 60), assist_at = null, bill_at = null, claim_code = null,
    final_bill = jsonb_set(b, '{lines}', coalesce((select jsonb_agg(l) from jsonb_array_elements(b -> 'lines') l where (l ->> 'applied_paise')::integer <> 0), '[]'::jsonb))
  where id = p_id;
  perform private.record_visit(s.mobile, s.customer_name, v_total,
    exists (select 1 from public.orders where session_id = p_id and marketing_consent), (now() at time zone 'Asia/Kolkata')::date);
  if v_loyalty > 0 then update public.customers set loyalty_used = loyalty_used + 1 where mobile = s.mobile; end if;
  return private.staff_session(p_id);
end $$;

do $$
declare f text;
begin
  foreach f in array array['staff_sessions()','staff_serve_order(uuid)','staff_adjust(uuid,text,integer,text,text)','staff_void_adjustment(uuid,text)',
    'staff_clear_request(uuid,text)','staff_settle(uuid,text,text,integer)'] loop
    execute 'revoke all on function public.' || f || ' from public, anon';
    execute 'grant execute on function public.' || f || ' to authenticated';
  end loop;
end $$;

-- 12. Walk-in and older orders without a session also build the customer's history --------------
create or replace function private.order_completed() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.session_id is null and new.status = 'completed' and old.status is distinct from 'completed' and new.mobile <> '' then
    perform private.record_visit(new.mobile, new.customer_name, new.total_paise, new.marketing_consent, new.order_date);
  end if;
  return new;
end $$;
drop trigger if exists orders_completed_visit on public.orders;
create trigger orders_completed_visit after update of status on public.orders for each row execute function private.order_completed();

-- First install only: customers who already paid before this upgrade are not "new".
insert into public.customers (mobile, name, completed_visits, lifetime_paise, first_visit, last_visit, marketing_consent, marketing_consent_at)
select o.mobile, max(o.customer_name), count(distinct o.order_date), sum(o.total_paise), min(o.order_date), max(o.order_date), bool_or(o.marketing_consent),
  case when bool_or(o.marketing_consent) then min(o.created_at) end
from public.orders o where o.status = 'completed' and o.session_id is null and o.mobile ~ '^[6-9][0-9]{9}$'
group by o.mobile on conflict (mobile) do nothing;

do $$
declare t text;
begin
  foreach t in array array['dining_sessions', 'session_adjustments', 'engagement_settings'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;
