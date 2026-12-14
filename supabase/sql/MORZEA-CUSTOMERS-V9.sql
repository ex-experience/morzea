-- MORZEA V9; additive customer schema, target uqvmmthvnllgllkyqguy.
begin;
do $$ begin
 if not exists(select 1 from public.morzea_products where code='01' and status='active' and size_label='250g / 150g') then raise exception 'Expected V8 catalog'; end if;
end $$;
create table if not exists public.morzea_customer_carts(
 user_id uuid primary key references auth.users(id) on delete cascade,
 qty_250 integer not null default 0 check(qty_250 between 0 and 99),
 qty_150 integer not null default 0 check(qty_150 between 0 and 99),
 seen_250 boolean not null default false,
 seen_150 boolean not null default false,
 updated_at timestamptz not null default now()
);
create table if not exists public.morzea_customer_preferences(
 user_id uuid primary key references auth.users(id) on delete cascade,
 member boolean not null default true,
 newsletter boolean not null default false,
 loyalty boolean not null default false,
 newsletter_consent_at timestamptz,
 loyalty_consent_at timestamptz,
 updated_at timestamptz not null default now(),
 check(not newsletter or newsletter_consent_at is not null),
 check(not loyalty or loyalty_consent_at is not null)
);
alter table public.morzea_customer_carts enable row level security;
alter table public.morzea_customer_preferences enable row level security;
revoke all on public.morzea_customer_carts,public.morzea_customer_preferences from public,anon,authenticated;
grant select,insert,update on public.morzea_customer_carts,public.morzea_customer_preferences to authenticated;
grant select,insert,update,delete on public.morzea_customer_carts,public.morzea_customer_preferences to service_role;
drop policy if exists customer_cart_select on public.morzea_customer_carts;
create policy customer_cart_select on public.morzea_customer_carts for select to authenticated using ((select auth.uid())=user_id);
drop policy if exists customer_cart_insert on public.morzea_customer_carts;
create policy customer_cart_insert on public.morzea_customer_carts for insert to authenticated with check ((select auth.uid())=user_id);
drop policy if exists customer_cart_update on public.morzea_customer_carts;
create policy customer_cart_update on public.morzea_customer_carts for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
drop policy if exists customer_preferences_select on public.morzea_customer_preferences;
create policy customer_preferences_select on public.morzea_customer_preferences for select to authenticated using ((select auth.uid())=user_id and coalesce((select auth.jwt())->>'is_anonymous','true')='false');
drop policy if exists customer_preferences_insert on public.morzea_customer_preferences;
create policy customer_preferences_insert on public.morzea_customer_preferences for insert to authenticated with check ((select auth.uid())=user_id and coalesce((select auth.jwt())->>'is_anonymous','true')='false');
drop policy if exists customer_preferences_update on public.morzea_customer_preferences;
create policy customer_preferences_update on public.morzea_customer_preferences for update to authenticated using ((select auth.uid())=user_id and coalesce((select auth.jwt())->>'is_anonymous','true')='false') with check ((select auth.uid())=user_id and coalesce((select auth.jwt())->>'is_anonymous','true')='false');
create or replace function public.morzea_save_customer_cart(p_qty_250 integer,p_qty_150 integer,p_seen_250 boolean default false,p_seen_150 boolean default false)
returns public.morzea_customer_carts language plpgsql security invoker set search_path='' as $$
declare r public.morzea_customer_carts; u uuid := auth.uid();
begin
 if u is null then raise exception 'Authentication required'; end if;
 if p_qty_250 is null or p_qty_150 is null or p_qty_250 not between 0 and 99 or p_qty_150 not between 0 and 99 then raise exception 'Invalid quantity'; end if;
 insert into public.morzea_customer_carts(user_id,qty_250,qty_150,seen_250,seen_150,updated_at)
 values(u,p_qty_250,p_qty_150,p_qty_250>0 or coalesce(p_seen_250,false),p_qty_150>0 or coalesce(p_seen_150,false),now())
 on conflict(user_id) do update set qty_250=excluded.qty_250,qty_150=excluded.qty_150,
 seen_250=public.morzea_customer_carts.seen_250 or excluded.seen_250,seen_150=public.morzea_customer_carts.seen_150 or excluded.seen_150,updated_at=now()
 returning * into r;
 return r;
end $$;
revoke all on function public.morzea_save_customer_cart(integer,integer,boolean,boolean) from public,anon;
grant execute on function public.morzea_save_customer_cart(integer,integer,boolean,boolean) to authenticated;
create or replace function public.morzea_save_customer_preferences(p_newsletter boolean,p_loyalty boolean)
returns public.morzea_customer_preferences language plpgsql security invoker set search_path='' as $$
declare r public.morzea_customer_preferences; u uuid := auth.uid();
begin
 if u is null or coalesce(auth.jwt()->>'is_anonymous','true') <> 'false' then raise exception 'Member authentication required'; end if;
 if p_newsletter is null or p_loyalty is null then raise exception 'Explicit preferences required'; end if;
 insert into public.morzea_customer_preferences(user_id,member,newsletter,loyalty,newsletter_consent_at,loyalty_consent_at,updated_at)
 values(u,true,p_newsletter,p_loyalty,case when p_newsletter then now() end,case when p_loyalty then now() end,now())
 on conflict(user_id) do update set newsletter=excluded.newsletter,loyalty=excluded.loyalty,
 newsletter_consent_at=case when excluded.newsletter then coalesce(public.morzea_customer_preferences.newsletter_consent_at,now()) else null end,
 loyalty_consent_at=case when excluded.loyalty then coalesce(public.morzea_customer_preferences.loyalty_consent_at,now()) else null end,updated_at=now()
 returning * into r;
 return r;
end $$;
revoke all on function public.morzea_save_customer_preferences(boolean,boolean) from public,anon;
grant execute on function public.morzea_save_customer_preferences(boolean,boolean) to authenticated;
commit;