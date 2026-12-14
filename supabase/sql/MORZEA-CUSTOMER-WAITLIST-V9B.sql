-- V9B: unverified guest interest, not an active membership or mailing list.
begin;
create table if not exists public.morzea_customer_waitlist(
 user_id uuid primary key references auth.users(id) on delete cascade,
 email text not null check(length(email) between 3 and 254 and email=lower(btrim(email)) and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
 membership_interest boolean not null default false,
 newsletter_interest boolean not null default false,
 loyalty_interest boolean not null default false,
 status text not null default 'pending_verification' check(status='pending_verification'),
 requested_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check(membership_interest or newsletter_interest or loyalty_interest)
);
alter table public.morzea_customer_waitlist enable row level security;
revoke all on public.morzea_customer_waitlist from public,anon,authenticated;
grant select,insert,update,delete on public.morzea_customer_waitlist to authenticated;
grant select,insert,update,delete on public.morzea_customer_waitlist to service_role;
drop policy if exists customer_waitlist_owner on public.morzea_customer_waitlist;
create policy customer_waitlist_owner on public.morzea_customer_waitlist for all to authenticated
 using ((select auth.uid())=user_id and coalesce((select auth.jwt())->>'is_anonymous','false')='true')
 with check ((select auth.uid())=user_id and coalesce((select auth.jwt())->>'is_anonymous','false')='true');
create or replace function public.morzea_save_customer_waitlist(p_email text,p_membership boolean,p_newsletter boolean,p_loyalty boolean)
returns public.morzea_customer_waitlist language plpgsql security invoker set search_path='' as $$
declare r public.morzea_customer_waitlist; u uuid := auth.uid(); e text := lower(btrim(p_email));
begin
 if u is null or coalesce(auth.jwt()->>'is_anonymous','false')<>'true' then raise exception 'Guest authentication required';end if;
 if e is null or length(e)>254 or e !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'Invalid email';end if;
 if p_membership is null or p_newsletter is null or p_loyalty is null or not(p_membership or p_newsletter or p_loyalty) then raise exception 'Explicit interest required';end if;
 insert into public.morzea_customer_waitlist(user_id,email,membership_interest,newsletter_interest,loyalty_interest,status,requested_at,updated_at)
 values(u,e,p_membership,p_newsletter,p_loyalty,'pending_verification',now(),now())
 on conflict(user_id) do update set email=excluded.email,membership_interest=excluded.membership_interest,newsletter_interest=excluded.newsletter_interest,loyalty_interest=excluded.loyalty_interest,requested_at=now(),updated_at=now()
 returning * into r;
 return r;
end $$;
revoke all on function public.morzea_save_customer_waitlist(text,boolean,boolean,boolean) from public,anon;
grant execute on function public.morzea_save_customer_waitlist(text,boolean,boolean,boolean) to authenticated;
commit;