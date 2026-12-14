-- MORZEA V10: limited customer requests and server-controlled loyalty ledger.
begin;
create table if not exists public.morzea_customer_requests(
 user_id uuid not null references auth.users(id) on delete cascade,
 request_type text not null check(request_type in ('privacy_access','privacy_correct','privacy_delete','support')),
 email text not null check(length(email) between 3 and 254 and email=lower(btrim(email)) and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
 message text not null default '' check(length(message)<=500),
 status text not null default 'pending_review' check(status in ('pending_review','reviewing','closed')),
 created_at timestamptz not null default now(),
 primary key(user_id,request_type)
);
create table if not exists public.morzea_loyalty_ledger(
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 points integer not null check(points between -100000 and 100000 and points<>0),
 reason text not null check(length(reason) between 1 and 160),
 created_at timestamptz not null default now()
);
create index if not exists morzea_loyalty_ledger_user on public.morzea_loyalty_ledger(user_id,created_at);
alter table public.morzea_customer_requests enable row level security;
alter table public.morzea_loyalty_ledger enable row level security;
revoke all on public.morzea_customer_requests,public.morzea_loyalty_ledger from public,anon,authenticated;
grant select on public.morzea_customer_requests,public.morzea_loyalty_ledger to authenticated;
grant insert(user_id,request_type,email,message) on public.morzea_customer_requests to authenticated;
grant select,insert,update,delete on public.morzea_customer_requests,public.morzea_loyalty_ledger to service_role;
drop policy if exists customer_requests_read on public.morzea_customer_requests;
create policy customer_requests_read on public.morzea_customer_requests for select to authenticated using ((select auth.uid())=user_id);
drop policy if exists customer_requests_create on public.morzea_customer_requests;
create policy customer_requests_create on public.morzea_customer_requests for insert to authenticated with check ((select auth.uid())=user_id and status='pending_review');
drop policy if exists loyalty_own_read on public.morzea_loyalty_ledger;
create policy loyalty_own_read on public.morzea_loyalty_ledger for select to authenticated using ((select auth.uid())=user_id and coalesce((select auth.jwt())->>'is_anonymous','true')='false');
-- Keep customer records private, prohibit guest writes to membership/loyalty balances.
commit;