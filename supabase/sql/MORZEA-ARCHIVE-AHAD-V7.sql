-- Target: uqvmmthvnllgllkyqguy only. Reversible retirement of empty AHAD tables.
begin;
do $check$
declare t text; n bigint;
begin
 if exists (select 1 from pg_tables where schemaname='public' and left(tablename,7)<>'morzea_' and tablename not in ('conversation_members','conversations','likes','messages','moments','profiles','reports','room_members','rooms','serious_intents')) then raise exception 'Unexpected legacy table'; end if;
 if exists(select 1 from auth.users) then raise exception 'Existing auth users require review'; end if;
 foreach t in array array['conversation_members','conversations','likes','messages','moments','profiles','reports','room_members','rooms','serious_intents'] loop
  execute format('select count(*) from public.%I',t) into n;
  if n<>0 then raise exception 'Legacy table % contains % rows; backup required',t,n; end if;
 end loop;
end;
$check$;
create schema ahad_legacy_archive authorization postgres;
revoke all on schema ahad_legacy_archive from public, anon, authenticated, service_role;
-- Preserve original function in the private archive; retain the managed trigger
-- but make its user-owned target a harmless invoker function.
create function ahad_legacy_archive.handle_new_user_original()
returns trigger language plpgsql security definer set search_path to 'public'
as $fn$ begin insert into public.profiles(id,display_name) values(new.id,coalesce(new.raw_user_meta_data->>'display_name','')) on conflict (id) do nothing; return new; end; $fn$;
revoke all on function ahad_legacy_archive.handle_new_user_original() from public, anon, authenticated, service_role;
create or replace function public.handle_new_user()
returns trigger language plpgsql security invoker set search_path to ''
as $fn$ begin return new; end; $fn$;
alter function public.handle_new_user() set schema ahad_legacy_archive;
revoke all on function ahad_legacy_archive.handle_new_user() from public, anon, authenticated, service_role; grant usage on schema ahad_legacy_archive to supabase_auth_admin; grant execute on function ahad_legacy_archive.handle_new_user() to supabase_auth_admin;
alter table public.conversation_members set schema ahad_legacy_archive;
alter table public.conversations set schema ahad_legacy_archive;
alter table public.likes set schema ahad_legacy_archive;
alter table public.messages set schema ahad_legacy_archive;
alter table public.moments set schema ahad_legacy_archive;
alter table public.profiles set schema ahad_legacy_archive;
alter table public.reports set schema ahad_legacy_archive;
alter table public.room_members set schema ahad_legacy_archive;
alter table public.rooms set schema ahad_legacy_archive;
alter table public.serious_intents set schema ahad_legacy_archive;
revoke all on all tables in schema ahad_legacy_archive from public, anon, authenticated, service_role;
revoke all on all sequences in schema ahad_legacy_archive from public, anon, authenticated, service_role;
do $verify$
begin
 if (select count(*) from pg_tables where schemaname='public')<>14 or exists(select 1 from pg_tables where schemaname='public' and left(tablename,7)<>'morzea_') then raise exception 'Unexpected public table inventory'; end if;
 if (select count(*) from pg_tables where schemaname='ahad_legacy_archive')<>10 then raise exception 'Archive inventory mismatch'; end if;
end;
$verify$;
commit;