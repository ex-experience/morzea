-- MORZÉA Production Hardening V4
-- Apply after the previously executed V2 + V3 SQL.
-- Removes the public SECURITY DEFINER AI RPC helpers from V3 and
-- replaces them with RLS-scoped direct reads/writes used by the Edge Function.

begin;

revoke all on function public.morzea_ai_request_guard(text)
from public, anon, authenticated;

revoke all on function public.morzea_ai_log_exchange(
  text,text,text,text,text,text,integer,jsonb
)
from public, anon, authenticated;

drop function if exists public.morzea_ai_request_guard(text);

drop function if exists public.morzea_ai_log_exchange(
  text,text,text,text,text,text,integer,jsonb
);

drop policy if exists morzea_ai_sessions_select_own
on public.morzea_ai_sessions;

create policy morzea_ai_sessions_select_own
on public.morzea_ai_sessions
for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists morzea_ai_messages_select_own
on public.morzea_ai_messages;

create policy morzea_ai_messages_select_own
on public.morzea_ai_messages
for select
to authenticated
using ((select auth.uid()) = user_id);

grant select on
  public.morzea_ai_sessions,
  public.morzea_ai_messages
to authenticated;

commit;
