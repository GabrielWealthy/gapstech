-- ============================================================================
-- GAPSTECH → NEW SUPABASE PROJECT  (migration)
-- Source: we-portal-production (ref urzuivoyaejhqfitfnrz)
-- Run this in the NEW project's SQL Editor (Dashboard → SQL Editor → New query).
-- Safe to re-run: uses IF NOT EXISTS / ON CONFLICT.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. TABLES
-- ----------------------------------------------------------------------------

create table if not exists public.gapstech_admins (
  email       text not null,
  created_at  timestamptz not null default now(),
  constraint gapstech_admins_pkey primary key (email)
);

create table if not exists public.gapstech_contact_messages (
  id          uuid not null default gen_random_uuid(),
  name        text not null,
  email       text not null,
  message     text not null,
  created_at  timestamptz not null default now(),
  constraint gapstech_contact_messages_pkey primary key (id)
);

create table if not exists public.gapstech_projects (
  id                 uuid not null default gen_random_uuid(),
  slug               text not null,
  title              text not null,
  summary            text not null,
  description        text not null,
  cover_image_url    text,
  gallery_image_urls text[] not null default '{}'::text[],
  video_url          text,
  video_link         text,
  tags               text[] not null default '{}'::text[],
  live_url           text,
  repo_url           text,
  project_date       date not null default current_date,
  published          boolean not null default false,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  constraint gapstech_projects_pkey primary key (id),
  constraint gapstech_projects_slug_key unique (slug)
);

-- ----------------------------------------------------------------------------
-- 2. ROW LEVEL SECURITY  (identical policies to the source project)
--    Admin identity is matched by the JWT email, so NO foreign key to
--    auth.users is needed. The admin accounts just have to exist in this
--    project's Authentication (see README step 3) so they get a JWT.
-- ----------------------------------------------------------------------------

alter table public.gapstech_admins          enable row level security;
alter table public.gapstech_contact_messages enable row level security;
alter table public.gapstech_projects         enable row level security;

drop policy if exists "admins can read their own row" on public.gapstech_admins;
create policy "admins can read their own row"
  on public.gapstech_admins for select
  to public
  using (email = (auth.jwt() ->> 'email'));

drop policy if exists "anyone can submit a contact message" on public.gapstech_contact_messages;
create policy "anyone can submit a contact message"
  on public.gapstech_contact_messages for insert
  to public
  with check (true);

drop policy if exists "admins can read contact messages" on public.gapstech_contact_messages;
create policy "admins can read contact messages"
  on public.gapstech_contact_messages for select
  to public
  using (exists (
    select 1 from public.gapstech_admins a
    where a.email = (auth.jwt() ->> 'email')
  ));

drop policy if exists "public can read published projects" on public.gapstech_projects;
create policy "public can read published projects"
  on public.gapstech_projects for select
  to public
  using (published = true);

drop policy if exists "admins can manage projects" on public.gapstech_projects;
create policy "admins can manage projects"
  on public.gapstech_projects for all
  to public
  using (exists (
    select 1 from public.gapstech_admins a
    where a.email = (auth.jwt() ->> 'email')
  ))
  with check (exists (
    select 1 from public.gapstech_admins a
    where a.email = (auth.jwt() ->> 'email')
  ));

-- ----------------------------------------------------------------------------
-- 3. DATA
-- ----------------------------------------------------------------------------

insert into public.gapstech_admins (email, created_at) values
  ('info@wealthyentrepreneur.com',    '2026-09-18T13:58:10.587585+00'),
  ('gabriel@wealthyentrepreneur.com', '2026-09-18T13:58:10.587585+00'),
  ('gabrielpius.gp@gmail.com',        '2026-09-18T13:58:10.587585+00')
on conflict (email) do nothing;

insert into public.gapstech_projects
  (id, slug, title, summary, description, cover_image_url, gallery_image_urls,
   video_url, video_link, tags, live_url, repo_url, project_date, published,
   created_at, updated_at)
values (
  'b96ce3cc-f10d-49c6-bfa1-75c73bc2eca2',
  'intelligence-machine-ai',
  'Intelligence Machine AI',
  $sm$A multi-tenant AI business-intelligence platform built for Wealthy Entrepreneur.$sm$,
  $ds$Intelligence Machine is a multi-tenant AI business-intelligence platform built for Wealthy Entrepreneur, a white-labeled portal that gives each client a fleet of personalized AI "Specialists" trained on their own business context, plus automated call intelligence, on-demand deep research, document generation, and usage-based billing, all under a strict per-tenant data-isolation model. I designed and built the full stack: a Supabase/Postgres backend with row-level security enforcing tenant and role boundaries, a Vue frontend, n8n-orchestrated AI pipelines (Claude + Gemini), a branded document-generation service, and a HIPAA-aware PHI-detection layer running across every client-facing input. The system handles everything from real-time call analysis and automated research reports to tiered subscription billing and compliance auditing built and shipped end-to-end as a production SaaS product.$ds$,
  -- NOTE: this URL still points at the OLD project's storage bucket.
  -- See README step 4 to re-host the image and update this value.
  'https://urzuivoyaejhqfitfnrz.supabase.co/storage/v1/object/public/gapstech-media/1785877351827-Screenshot%202026-08-04%20220003.png',
  '{}'::text[],
  null,
  null,
  array['AI','SaaS','Business Intelligence','Supabase','n8n','Multi-tenant'],
  'https://www.intelligencemachine.ai',
  null,
  '2026-08-04',
  true,
  '2026-08-04T21:22:52.342989+00',
  '2026-08-04T21:22:52.342989+00'
)
on conflict (id) do nothing;

insert into public.gapstech_contact_messages (id, name, email, message, created_at) values
  ('8a5a9014-ccf4-40b2-84fa-e939ae299416', 'Gabriel Pius', 'gapstechs@gmail.com',      'I want to setup an automation',    '2026-08-04T22:44:23.070041+00'),
  ('85eb4172-2c32-4f9b-9e20-b435430a34f7', 'Destiny GP',   'gabrielpius.gp@gmail.com', 'I want to setup mu bubble account', '2026-08-04T23:34:32.318377+00')
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- 4. CONTACT-FORM NOTIFICATION TRIGGER  (OPTIONAL — left disabled)
--    The source project fires an AFTER INSERT trigger that calls a Supabase
--    Edge Function ("gapstech-contact-notify") via pg_net to email you on each
--    new contact message. That Edge Function is NOT in your repo and is not
--    recreated here. To keep notifications working in the new project:
--      a) Enable pg_net:  Dashboard → Database → Extensions → enable "pg_net".
--      b) Deploy an edge function named gapstech-contact-notify to THIS project.
--      c) Replace __NEW_REF__ and __NEW_ANON_KEY__ below with this project's
--         values (Settings → API), then uncomment this whole block.
--    If you don't need the email notification, just leave this block commented.
-- ----------------------------------------------------------------------------
/*
create or replace function public.gapstech_notify_new_contact_message()
returns trigger
language plpgsql
security definer
set search_path to 'public','extensions'
as $fn$
begin
  perform net.http_post(
    url := 'https://__NEW_REF__.supabase.co/functions/v1/gapstech-contact-notify',
    headers := jsonb_build_object(
      'Content-Type','application/json',
      'Authorization','Bearer __NEW_ANON_KEY__'
    ),
    body := jsonb_build_object('record', row_to_json(new))
  );
  return new;
end;
$fn$;

drop trigger if exists on_gapstech_contact_message_insert on public.gapstech_contact_messages;
create trigger on_gapstech_contact_message_insert
  after insert on public.gapstech_contact_messages
  for each row execute function public.gapstech_notify_new_contact_message();
*/

-- ============================================================================
-- Done. Verify:
--   select count(*) from public.gapstech_projects;          -- expect 1
--   select count(*) from public.gapstech_admins;            -- expect 3
--   select count(*) from public.gapstech_contact_messages;  -- expect 2
-- ============================================================================
