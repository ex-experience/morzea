-- MORZÉA Production Hardening Patch V3
-- Safe to run after MORZEA-PRODUCTION-INIT-V2.sql
-- Adds server-side AI rate limiting and atomic conversation logging.

begin;

create or replace function public.morzea_ai_request_guard(
  p_session_id text
)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_recent integer := 0;
begin
  if v_uid is null then
    raise exception 'authentication required';
  end if;

  select count(*)::integer
    into v_recent
  from public.morzea_ai_messages
  where user_id = v_uid
    and role = 'user'
    and created_at >= now() - interval '5 minutes';

  -- 12 user prompts per authenticated visitor per rolling 5 minutes.
  if v_recent >= 12 then
    return -1;
  end if;

  return v_recent;
end;
$$;

create or replace function public.morzea_ai_log_exchange(
  p_session_id text,
  p_language text,
  p_provider text,
  p_model text,
  p_user_content text,
  p_assistant_content text,
  p_source_count integer default 0,
  p_metadata jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_session_id text := left(coalesce(nullif(trim(p_session_id), ''), gen_random_uuid()::text), 160);
  v_language text := case when p_language = 'ar' then 'ar' else 'en' end;
  v_provider text := left(coalesce(nullif(trim(p_provider), ''), 'gemini'), 60);
  v_model text := left(coalesce(trim(p_model), ''), 120);
  v_user_content text := left(coalesce(p_user_content, ''), 8000);
  v_assistant_content text := left(coalesce(p_assistant_content, ''), 16000);
  v_source_count integer := greatest(0, least(coalesce(p_source_count, 0), 20));
begin
  if v_uid is null then
    raise exception 'authentication required';
  end if;

  if length(trim(v_user_content)) = 0 or length(trim(v_assistant_content)) = 0 then
    raise exception 'message content required';
  end if;

  insert into public.morzea_ai_messages (
    user_id, session_id, role, content, language,
    provider, model, source_count, metadata
  )
  values
    (
      v_uid, v_session_id, 'user', v_user_content, v_language,
      v_provider, v_model, 0, coalesce(p_metadata, '{}'::jsonb)
    ),
    (
      v_uid, v_session_id, 'assistant', v_assistant_content, v_language,
      v_provider, v_model, v_source_count, coalesce(p_metadata, '{}'::jsonb)
    );

  insert into public.morzea_ai_sessions (
    user_id, session_id, language, provider, model,
    last_role, last_message_preview, message_count, started_at, updated_at
  )
  values (
    v_uid, v_session_id, v_language, v_provider, v_model,
    'assistant', left(v_assistant_content, 220), 2, now(), now()
  )
  on conflict (user_id, session_id)
  do update set
    language = excluded.language,
    provider = excluded.provider,
    model = excluded.model,
    last_role = 'assistant',
    last_message_preview = excluded.last_message_preview,
    message_count = public.morzea_ai_sessions.message_count + 2,
    updated_at = now();
end;
$$;

revoke all on function public.morzea_ai_request_guard(text) from public, anon;
revoke all on function public.morzea_ai_log_exchange(text,text,text,text,text,text,integer,jsonb) from public, anon;

grant execute on function public.morzea_ai_request_guard(text) to authenticated;
grant execute on function public.morzea_ai_log_exchange(text,text,text,text,text,text,integer,jsonb) to authenticated;

commit;
