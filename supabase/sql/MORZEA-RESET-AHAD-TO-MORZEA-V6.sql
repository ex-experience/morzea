-- MORZÉA V6 — AHAD -> MORZÉA full application reset
-- TARGET PROJECT: uqvmmthvnllgllkyqguy
-- DESTRUCTIVE: removes all user application objects in public schema.
-- PRESERVES Supabase-managed schemas such as auth, storage, extensions,
-- realtime, vault, graphql, supabase_functions, and migration history.
--
-- IMPORTANT:
-- Storage binary objects and Auth users are NOT deleted here because
-- those should be removed through Supabase Storage/Auth admin APIs to
-- avoid orphaned files or invalid auth state.

begin;

-- Remove any prior MORZÉA application-only schema so this is a clean install.
drop schema if exists morzea cascade;

-- Remove AHAD / legacy application objects from the exposed public schema.
drop schema if exists public cascade;

-- Recreate the Supabase application schema with the expected ownership/grants.
create schema public authorization postgres;

comment on schema public is 'standard public schema';

grant usage on schema public to postgres, anon, authenticated, service_role;
grant create on schema public to postgres, service_role;
grant all on schema public to postgres;

-- Keep future objects manageable by Supabase roles.
alter default privileges for role postgres in schema public
  grant all on tables to postgres, service_role;
alter default privileges for role postgres in schema public
  grant all on sequences to postgres, service_role;
alter default privileges for role postgres in schema public
  grant all on functions to postgres, service_role;

commit;

-- ============================================================
-- MORZÉA fresh backend install starts below.
-- ============================================================

[Reading 524 lines from start (total: 524 lines, 0 remaining)]

-- MORZÉA backend foundation
-- Supabase/Postgres schema, RLS and Storage buckets.

begin;

create extension if not exists pgcrypto;

create schema if not exists morzea;

-- Keep public-facing tables in public schema for Supabase Data API simplicity.
create table if not exists public.morzea_site_config (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  is_public boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.morzea_brand_content (
  id uuid primary key default gen_random_uuid(),
  content_key text not null,
  locale text not null check (locale in ('ar','en')),
  content text not null,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  version integer not null default 1,
  updated_at timestamptz not null default now(),
  unique(content_key, locale, version)
);

create table if not exists public.morzea_products (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  ritual_step smallint not null check (ritual_step between 1 and 99),
  ritual_en text not null,
  ritual_ar text not null,
  name_en text not null,
  name_ar text not null,
  subtitle_en text not null default '',
  subtitle_ar text not null default '',
  description_en text not null default '',
  description_ar text not null default '',
  how_to_en text not null default '',
  how_to_ar text not null default '',
  verification_en text not null default '',
  verification_ar text not null default '',
  size_label text not null default '',
  price_sar numeric(10,2) not null check (price_sar >= 0),
  accent text not null default '',
  status text not null default 'draft' check (status in ('draft','active','archived')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.morzea_product_media (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.morzea_products(id) on delete cascade,
  storage_bucket text not null default 'morzea-public',
  storage_path text not null,
  role text not null default 'gallery' check (role in ('primary','gallery','usage','detail','share')),
  alt_en text not null default '',
  alt_ar text not null default '',
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  unique(product_id, storage_bucket, storage_path)
);

create table if not exists public.morzea_brand_assets (
  id uuid primary key default gen_random_uuid(),
  asset_key text not null unique,
  bucket text not null,
  path text not null,
  mime_type text not null default 'application/octet-stream',
  alt_en text not null default '',
  alt_ar text not null default '',
  is_public boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.morzea_knowledge_versions (
  id uuid primary key default gen_random_uuid(),
  version text not null unique,
  payload jsonb not null,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.morzea_sources (
  id uuid primary key default gen_random_uuid(),
  source_type text not null,
  title text not null,
  url text not null unique,
  authority_rank smallint not null default 50 check (authority_rank between 0 and 100),
  is_approved boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.morzea_claims (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.morzea_products(id) on delete cascade,
  claim_key text not null,
  claim_en text not null,
  claim_ar text not null,
  verification_status text not null default 'pending' check (verification_status in ('pending','verified','rejected','expired')),
  evidence_path text,
  verified_at timestamptz,
  expires_at timestamptz,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(product_id, claim_key)
);

create table if not exists public.morzea_visitors (
  session_id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  first_path text not null default '',
  last_path text not null default '',
  referrer text not null default '',
  language text not null default 'en',
  timezone text not null default '',
  device_type text not null default '',
  viewport text not null default '',
  screen text not null default '',
  user_agent text not null default '',
  platform text not null default '',
  campaign jsonb not null default '{}'::jsonb,
  consent_version text not null default '',
  page_views integer not null default 1 check (page_views >= 0),
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

create table if not exists public.morzea_events (
  id bigint generated by default as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  session_id text not null,
  event_name text not null,
  path text not null default '',
  language text not null default 'en',
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.morzea_leads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  session_id text not null,
  type text not null,
  email text,
  language text not null default 'en',
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.morzea_ai_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  session_id text not null,
  language text not null default 'en',
  provider text not null default 'gemini',
  model text not null default '',
  last_role text not null default '',
  last_message_preview text not null default '',
  message_count integer not null default 0 check (message_count >= 0),
  started_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, session_id)
);

create table if not exists public.morzea_ai_messages (
  id bigint generated by default as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  session_id text not null,
  role text not null check (role in ('user','assistant','system','tool')),
  content text not null,
  language text not null default 'en',
  provider text not null default '',
  model text not null default '',
  source_count integer not null default 0,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.morzea_errors (
  id bigint generated by default as identity primary key,
  user_id uuid references auth.users(id) on delete set null,
  session_id text not null default '',
  message text not null,
  source text not null default '',
  line integer not null default 0,
  column_no integer not null default 0,
  context jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists morzea_events_session_created_idx on public.morzea_events(session_id, created_at desc);
create index if not exists morzea_events_name_created_idx on public.morzea_events(event_name, created_at desc);
create index if not exists morzea_leads_created_idx on public.morzea_leads(created_at desc);
create index if not exists morzea_ai_messages_session_idx on public.morzea_ai_messages(user_id, session_id, created_at);
create index if not exists morzea_errors_created_idx on public.morzea_errors(created_at desc);
create index if not exists morzea_products_status_sort_idx on public.morzea_products(status, sort_order);

-- Updated-at helper.
create or replace function public.morzea_set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists morzea_products_updated_at on public.morzea_products;
create trigger morzea_products_updated_at before update on public.morzea_products
for each row execute function public.morzea_set_updated_at();

drop trigger if exists morzea_claims_updated_at on public.morzea_claims;
create trigger morzea_claims_updated_at before update on public.morzea_claims
for each row execute function public.morzea_set_updated_at();

-- Atomic visitor upsert/page-view counter, still bound to auth.uid().
create or replace function public.morzea_touch_visitor(
  p_session_id text,
  p_first_path text,
  p_last_path text,
  p_referrer text,
  p_language text,
  p_timezone text,
  p_device_type text,
  p_viewport text,
  p_screen text,
  p_user_agent text,
  p_platform text,
  p_campaign jsonb,
  p_consent_version text
)
returns void
language plpgsql
security invoker
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'authentication required';
  end if;

  insert into public.morzea_visitors (
    session_id, user_id, first_path, last_path, referrer, language, timezone,
    device_type, viewport, screen, user_agent, platform, campaign, consent_version,
    page_views, first_seen_at, last_seen_at
  ) values (
    left(p_session_id, 160), auth.uid(), left(coalesce(p_first_path,''),500),
    left(coalesce(p_last_path,''),500), left(coalesce(p_referrer,''),1200),
    left(coalesce(p_language,'en'),32), left(coalesce(p_timezone,''),100),
    left(coalesce(p_device_type,''),32), left(coalesce(p_viewport,''),64),
    left(coalesce(p_screen,''),64), left(coalesce(p_user_agent,''),1000),
    left(coalesce(p_platform,''),120), coalesce(p_campaign,'{}'::jsonb),
    left(coalesce(p_consent_version,''),100), 1, now(), now()
  )
  on conflict (session_id) do update set
    last_path = excluded.last_path,
    language = excluded.language,
    timezone = excluded.timezone,
    device_type = excluded.device_type,
    viewport = excluded.viewport,
    screen = excluded.screen,
    user_agent = excluded.user_agent,
    platform = excluded.platform,
    campaign = excluded.campaign,
    consent_version = excluded.consent_version,
    page_views = public.morzea_visitors.page_views + 1,
    last_seen_at = now()
  where public.morzea_visitors.user_id = auth.uid();
end;
$$;

-- RLS
alter table public.morzea_site_config enable row level security;
alter table public.morzea_brand_content enable row level security;
alter table public.morzea_products enable row level security;
alter table public.morzea_product_media enable row level security;
alter table public.morzea_brand_assets enable row level security;
alter table public.morzea_knowledge_versions enable row level security;
alter table public.morzea_sources enable row level security;
alter table public.morzea_claims enable row level security;
alter table public.morzea_visitors enable row level security;
alter table public.morzea_events enable row level security;
alter table public.morzea_leads enable row level security;
alter table public.morzea_ai_sessions enable row level security;
alter table public.morzea_ai_messages enable row level security;
alter table public.morzea_errors enable row level security;

-- Public read only for explicitly published content.
drop policy if exists morzea_site_config_public_read on public.morzea_site_config;
create policy morzea_site_config_public_read on public.morzea_site_config
for select to anon, authenticated using (is_public = true);

drop policy if exists morzea_brand_content_public_read on public.morzea_brand_content;
create policy morzea_brand_content_public_read on public.morzea_brand_content
for select to anon, authenticated using (status = 'published');

drop policy if exists morzea_products_public_read on public.morzea_products;
create policy morzea_products_public_read on public.morzea_products
for select to anon, authenticated using (status = 'active');

drop policy if exists morzea_product_media_public_read on public.morzea_product_media;
create policy morzea_product_media_public_read on public.morzea_product_media
for select to anon, authenticated using (is_published = true);

drop policy if exists morzea_brand_assets_public_read on public.morzea_brand_assets;
create policy morzea_brand_assets_public_read on public.morzea_brand_assets
for select to anon, authenticated using (is_public = true);

drop policy if exists morzea_knowledge_public_read on public.morzea_knowledge_versions;
create policy morzea_knowledge_public_read on public.morzea_knowledge_versions
for select to anon, authenticated using (status = 'published');

drop policy if exists morzea_sources_public_read on public.morzea_sources;
create policy morzea_sources_public_read on public.morzea_sources
for select to anon, authenticated using (is_approved = true);

drop policy if exists morzea_claims_public_read on public.morzea_claims;
create policy morzea_claims_public_read on public.morzea_claims
for select to anon, authenticated using (verification_status = 'verified');

-- Per-user telemetry writes. No public reads.
drop policy if exists morzea_visitors_insert_own on public.morzea_visitors;
create policy morzea_visitors_insert_own on public.morzea_visitors
for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists morzea_visitors_select_own on public.morzea_visitors;
create policy morzea_visitors_select_own on public.morzea_visitors
for select to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists morzea_visitors_update_own on public.morzea_visitors;
create policy morzea_visitors_update_own on public.morzea_visitors
for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists morzea_events_insert_own on public.morzea_events;
create policy morzea_events_insert_own on public.morzea_events
for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists morzea_leads_insert_own on public.morzea_leads;
create policy morzea_leads_insert_own on public.morzea_leads
for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists morzea_ai_sessions_insert_own on public.morzea_ai_sessions;
create policy morzea_ai_sessions_insert_own on public.morzea_ai_sessions
for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists morzea_ai_sessions_select_own on public.morzea_ai_sessions;
create policy morzea_ai_sessions_select_own on public.morzea_ai_sessions
for select to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists morzea_ai_sessions_update_own on public.morzea_ai_sessions;
create policy morzea_ai_sessions_update_own on public.morzea_ai_sessions
for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists morzea_ai_messages_select_own on public.morzea_ai_messages;
create policy morzea_ai_messages_select_own on public.morzea_ai_messages
for select to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists morzea_ai_messages_insert_own on public.morzea_ai_messages;
create policy morzea_ai_messages_insert_own on public.morzea_ai_messages
for insert to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists morzea_errors_insert_own on public.morzea_errors;
create policy morzea_errors_insert_own on public.morzea_errors
for insert to authenticated with check ((select auth.uid()) = user_id);

-- Storage buckets. Public website media is readable via CDN; sensitive brand/evidence docs remain private.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('morzea-public', 'morzea-public', true, 20971520, array['image/jpeg','image/png','image/webp','image/avif','video/mp4']),
  ('morzea-brand-private', 'morzea-brand-private', false, 52428800, null),
  ('morzea-evidence', 'morzea-evidence', false, 52428800, array['application/pdf','image/jpeg','image/png','image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Explicit read policy for public objects (public bucket also supports public URL delivery).
drop policy if exists morzea_public_storage_read on storage.objects;
create policy morzea_public_storage_read on storage.objects
for select to anon, authenticated using (bucket_id = 'morzea-public');

-- Lock down all direct client mutation of storage; uploads happen through trusted admin/backend tooling.

revoke all on public.morzea_visitors from anon;
revoke all on public.morzea_events from anon;
revoke all on public.morzea_leads from anon;
revoke all on public.morzea_ai_sessions from anon;
revoke all on public.morzea_ai_messages from anon;
revoke all on public.morzea_errors from anon;

grant select on public.morzea_site_config, public.morzea_brand_content, public.morzea_products,
  public.morzea_product_media, public.morzea_brand_assets, public.morzea_knowledge_versions,
  public.morzea_sources, public.morzea_claims to anon, authenticated;

grant select, insert, update on public.morzea_visitors to authenticated;
grant insert on public.morzea_events, public.morzea_leads, public.morzea_errors to authenticated;
grant select, insert, update on public.morzea_ai_sessions to authenticated;
grant select, insert on public.morzea_ai_messages to authenticated;

revoke execute on function public.morzea_set_updated_at() from public, anon, authenticated;
revoke execute on function public.morzea_touch_visitor(text,text,text,text,text,text,text,text,text,text,text,jsonb,text) from public, anon;
grant execute on function public.morzea_touch_visitor(text,text,text,text,text,text,text,text,text,text,text,jsonb,text) to authenticated;

commit;


-- ============================================================
-- MORZÉA PRODUCTION SEED
-- ============================================================

begin;

insert into public.morzea_site_config(key, value, is_public)
values
('brand_identity', jsonb_build_object(
  'name','MORZÉA','arabic','مورزيا','descriptor','Moroccan Rituals · Saudi House',
  'campaign_line','TWO KINGDOMS. ONE BEAUTY HOUSE.',
  'origin_principle','Origin is not decoration. Origin is proof.'
), true),
('telemetry', jsonb_build_object('consentVersion','2026-08-30','enabled',true), true)
on conflict (key) do update set value=excluded.value, is_public=excluded.is_public, updated_at=now();

insert into public.morzea_products (
  code, ritual_step, ritual_en, ritual_ar, name_en, name_ar,
  subtitle_en, subtitle_ar, description_en, description_ar,
  how_to_en, how_to_ar, verification_en, verification_ar,
  size_label, price_sar, accent, status, sort_order
) values
('01',1,'SOFTEN','التليين','Moroccan Black Soap','الصابون البلدي المغربي',
 'Moroccan black soap · 200 g','صابون بلدي مغربي · 200 غ',
 'A rich black-soap ritual designed to prepare the skin for the Kessa step, with a dense sensorial texture and a deliberately slow bathing rhythm.',
 'طقس غني بالصابون البلدي صُمم لتهيئة البشرة قبل خطوة الليفة، بملمس حسي كثيف وإيقاع استحمام متأنٍ.',
 'Warm the skin with steam or warm water. Apply a thin layer over damp body skin, avoiding the face and sensitive areas. Rinse before exfoliating.',
 'دفّئي البشرة بالبخار أو الماء الدافئ، ثم وزّعي طبقة رقيقة على بشرة الجسم المبللة، مع تجنّب الوجه والمناطق الحساسة، واشطفيها قبل التقشير.',
 'Supplier, batch, manufacturer, ingredient and origin documentation must be verified before commercial claims are published.',
 'يجب التحقق من وثائق المورد والدفعة والمصنّع والمكونات والمنشأ قبل نشر أي ادعاءات تجارية.',
 '200 g',110,'#d10a62','active',1),
('02',2,'REVEAL','الكشف','Moroccan Kessa','الليفة المغربية',
 'Premium exfoliating Kessa · 1 glove','ليفة كيسا مغربية فاخرة للتقشير · قطعة واحدة',
 'A purpose-built exfoliating textile for the reveal step, given a distinct sculptural identity rather than treated as a generic accessory.',
 'نسيج تقشير صُمم خصيصًا لمرحلة الكشف، بهوية نحتية مستقلة بدل التعامل معه كإكسسوار عام.',
 'After rinsing the black soap, use the damp Kessa on wet skin with long, controlled strokes. Reduce pressure and frequency for sensitive skin.',
 'بعد شطف الصابون، استخدمي الليفة المبللة على البشرة الرطبة بحركات طويلة ومتحكَّم بها، وخفّفي الضغط وتكرار الاستخدام للبشرة الحساسة.',
 'Textile composition, manufacturing location and origin claims must match the approved production sample and supplier declaration.',
 'يجب أن تتطابق خامة النسيج وبلد التصنيع وادعاءات المنشأ مع عينة الإنتاج المعتمدة وإقرار المورد.',
 '1 glove',65,'#e66c1c','active',2),
('03',3,'NOURISH','التغذية','Argan Facial Oil','زيت الأرجان للوجه',
 'Facial argan oil · 30 ml','زيت أرجان للعناية بالبشرة · 30 مل',
 'The closing ritual: a concentrated facial-oil concept designed for a few drops pressed into clean, slightly damp skin.',
 'الخطوة الختامية: زيت للعناية بالبشرة يُستخدم ببضع قطرات تُضغط بلطف على بشرة نظيفة ورطبة قليلًا.',
 'Warm 2–4 drops between the fingertips and press gently onto the face and neck. Adjust the amount to your skin type and patch test before first use.',
 'دفّئي 2–4 قطرات بين أطراف الأصابع واضغطيها بلطف على الوجه والرقبة. عدّلي الكمية حسب نوع بشرتك، واختبري المنتج على منطقة صغيرة قبل أول استخدام.',
 'Organic status, Moroccan origin, purity and extraction method require documentary verification before those claims are published.',
 'يتطلب نشر ادعاءات الاعتماد العضوي والمنشأ المغربي والنقاء وطريقة الاستخلاص توثيقًا معتمدًا مسبقًا.',
 '30 ml',180,'#0c776c','active',3)
on conflict (code) do update set
 ritual_step=excluded.ritual_step, ritual_en=excluded.ritual_en, ritual_ar=excluded.ritual_ar,
 name_en=excluded.name_en, name_ar=excluded.name_ar, subtitle_en=excluded.subtitle_en,
 subtitle_ar=excluded.subtitle_ar, description_en=excluded.description_en, description_ar=excluded.description_ar,
 how_to_en=excluded.how_to_en, how_to_ar=excluded.how_to_ar, verification_en=excluded.verification_en,
 verification_ar=excluded.verification_ar, size_label=excluded.size_label, price_sar=excluded.price_sar,
 accent=excluded.accent, status=excluded.status, sort_order=excluded.sort_order, updated_at=now();

insert into public.morzea_sources(source_type,title,url,authority_rank,is_approved)
values
('official_cultural','UNESCO — Argan, practices and know-how concerning the argan tree','https://ich.unesco.org/en/RL/argan-practices-and-know-how-concerning-the-argan-tree-00955',100,true),
('official_agriculture','FAO — Argan-based system in Morocco','https://www.fao.org/giahs/giahs-around-the-world/morocco-argan-based-system/en',100,true),
('peer_reviewed','Argan Oil: Chemical Composition, Extraction Process, and Quality Control','https://pmc.ncbi.nlm.nih.gov/articles/PMC8850956/',90,true),
('peer_reviewed','The Importance of Argan Oil in Medicine and Cosmetology','https://pubmed.ncbi.nlm.nih.gov/39458566/',90,true)
on conflict(url) do update set source_type=excluded.source_type,title=excluded.title,authority_rank=excluded.authority_rank,is_approved=excluded.is_approved;

insert into public.morzea_knowledge_versions(version,payload,status,published_at)
values ('2026-08-30', jsonb_build_object(
 'brand', jsonb_build_object(
   'name','MORZÉA','arabic','مورزيا','category','Luxury Moroccan Beauty & Hammam Ritual House',
   'founding','Founded in Saudi Arabia','root','Rooted in Moroccan beauty rituals and provenance',
   'descriptor','Moroccan Rituals · Saudi House','campaign_line','TWO KINGDOMS. ONE BEAUTY HOUSE.',
   'promise','Moroccan ritual elevated with precision.',
   'ritual',jsonb_build_array('SOFTEN','REVEAL','NOURISH'),
   'origin_principle','Origin is not decoration. Origin is proof.',
   'name_story',jsonb_build_object(
     'status','brand-defined, not historical etymology',
     'summary','MORZÉA is a coined proprietary name. MOR intentionally opens toward Morocco/origin; ZÉA is a lyrical proprietary ending expressing movement, femininity and transformation.',
     'never_claim','Never present MORZÉA as an ancient or historical name for Morocco.'
   )
 ),
 'claims_policy', jsonb_build_array(
   'Do not publish unverified origin, purity, organic, clinical, sustainability or efficacy claims.',
   'Do not claim MORZÉA is a historical Moroccan word or name.',
   'Do not position cosmetics as medical treatment.',
   'Use Authentic Moroccan, Made in Morocco, 100% Pure Argan Oil, Organic, Cold Pressed or equivalent SKU claims only when final evidence supports them.'
 ),
 'approved_brand_story',jsonb_build_object(
   'ar','MORZÉA دار جمال سعودية التأسيس، مغربية الجذور، تعيد تقديم طقوس الحمّام والعناية المغربية ضمن تجربة معاصرة تقوم على الأصل والحرفة واللمس.',
   'en','MORZÉA is a Saudi-founded beauty house devoted to Moroccan ritual. The house begins with origin, craft and ingredient, then elevates each step through modern design, precise education and a sensorial experience made to be repeated.'
 )
), 'published', now())
on conflict(version) do update set payload=excluded.payload,status='published',published_at=excluded.published_at;

commit;

[executed on device: JIMAM (5775ec69-d581-4cca-b631-b4477a0c43b7)]

-- ============================================================
-- POST-INSTALL VERIFICATION
-- ============================================================

-- Should return only MORZÉA application tables in public.
select
  table_name
from information_schema.tables
where table_schema = 'public'
  and table_type = 'BASE TABLE'
order by table_name;

-- Should return zero rows.
select
  table_name as unexpected_non_morzea_table
from information_schema.tables
where table_schema = 'public'
  and table_type = 'BASE TABLE'
  and table_name not like 'morzea_%'
order by table_name;

-- Should return three active products.
select
  code,
  name_en,
  name_ar,
  price_sar,
  status
from public.morzea_products
order by sort_order;

-- Should return the three MORZÉA buckets (legacy buckets may still require
-- Storage Admin API cleanup if they contain binary objects).
select
  id,
  public
from storage.buckets
where id like 'morzea-%'
order by id;
