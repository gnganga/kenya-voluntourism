-- CMS tables, profiles, RLS, storage. Requires Supabase Auth.

-- Profiles (linked to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (id = auth.uid());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select p.is_admin from public.profiles p where p.id = auth.uid()),
    false
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, is_admin)
  values (new.id, new.email, false);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Site settings (single row)
create table if not exists public.site_settings (
  id int primary key default 1,
  constraint site_settings_singleton check (id = 1),
  site_name text not null default 'Kenya Voluntourism',
  tagline text,
  footer_blurb text,
  nav_items jsonb not null default '[]'::jsonb,
  default_seo_title text,
  default_seo_description text,
  social_facebook text,
  social_instagram text,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

drop policy if exists "site_settings_public_read" on public.site_settings;
create policy "site_settings_public_read"
  on public.site_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "site_settings_admin_write" on public.site_settings;
create policy "site_settings_admin_write"
  on public.site_settings for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Programs
create table if not exists public.programs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  slug text not null unique,
  destination_slug text not null default 'kenya',
  title text not null,
  location text,
  duration_min_weeks int not null default 1,
  duration_max_weeks int not null default 12,
  start_dates_note text,
  min_age int,
  price_from numeric(12, 2),
  currency text not null default 'USD',
  stripe_price_id text,
  teaser text,
  body_markdown text,
  hero_image_url text,
  gallery_urls text[] not null default '{}',
  impact_blurb text,
  eligibility text[] not null default '{}',
  sdg_tags text[] not null default '{}',
  featured boolean not null default false,
  sort_order int not null default 0,
  published boolean not null default false,
  seo_title text,
  seo_description text,
  seo_og_image_url text
);

create index if not exists programs_destination_published_idx
  on public.programs (destination_slug, published, sort_order);

alter table public.programs enable row level security;

drop policy if exists "programs_public_read" on public.programs;
create policy "programs_public_read"
  on public.programs for select
  to anon, authenticated
  using (published = true);

drop policy if exists "programs_admin_all" on public.programs;
create policy "programs_admin_all"
  on public.programs for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop trigger if exists programs_set_updated_at on public.programs;
create trigger programs_set_updated_at
  before update on public.programs
  for each row execute function public.set_updated_at();

-- FAQs
create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  question text not null,
  answer_markdown text,
  sort_order int not null default 0,
  published boolean not null default false
);

alter table public.faqs enable row level security;

drop policy if exists "faqs_public_read" on public.faqs;
create policy "faqs_public_read"
  on public.faqs for select
  to anon, authenticated
  using (published = true);

drop policy if exists "faqs_admin_all" on public.faqs;
create policy "faqs_admin_all"
  on public.faqs for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop trigger if exists faqs_set_updated_at on public.faqs;
create trigger faqs_set_updated_at
  before update on public.faqs
  for each row execute function public.set_updated_at();

-- Blog posts
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  slug text not null unique,
  title text not null,
  excerpt text,
  body_markdown text,
  published_at timestamptz,
  published boolean not null default false,
  cover_image_url text,
  seo_title text,
  seo_description text
);

alter table public.blog_posts enable row level security;

drop policy if exists "blog_posts_public_read" on public.blog_posts;
create policy "blog_posts_public_read"
  on public.blog_posts for select
  to anon, authenticated
  using (published = true);

drop policy if exists "blog_posts_admin_all" on public.blog_posts;
create policy "blog_posts_admin_all"
  on public.blog_posts for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop trigger if exists blog_posts_set_updated_at on public.blog_posts;
create trigger blog_posts_set_updated_at
  before update on public.blog_posts
  for each row execute function public.set_updated_at();

-- Add-on tours
create table if not exists public.addon_tours (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  slug text,
  title text not null,
  summary text,
  duration_label text,
  from_price numeric(12, 2),
  currency text not null default 'USD',
  image_url text,
  published boolean not null default true,
  sort_order int not null default 0
);

alter table public.addon_tours enable row level security;

drop policy if exists "addon_tours_public_read" on public.addon_tours;
create policy "addon_tours_public_read"
  on public.addon_tours for select
  to anon, authenticated
  using (published = true);

drop policy if exists "addon_tours_admin_all" on public.addon_tours;
create policy "addon_tours_admin_all"
  on public.addon_tours for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop trigger if exists addon_tours_set_updated_at on public.addon_tours;
create trigger addon_tours_set_updated_at
  before update on public.addon_tours
  for each row execute function public.set_updated_at();

-- Storage for program images
insert into storage.buckets (id, name, public)
values ('program-media', 'program-media', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "program_media_public_read" on storage.objects;
create policy "program_media_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'program-media');

drop policy if exists "program_media_admin_insert" on storage.objects;
create policy "program_media_admin_insert"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'program-media'
    and public.is_admin()
  );

drop policy if exists "program_media_admin_update" on storage.objects;
create policy "program_media_admin_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'program-media' and public.is_admin())
  with check (bucket_id = 'program-media' and public.is_admin());

drop policy if exists "program_media_admin_delete" on storage.objects;
create policy "program_media_admin_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'program-media' and public.is_admin());

-- Seed defaults (idempotent)
insert into public.site_settings (id, site_name, tagline, footer_blurb, nav_items, default_seo_title, default_seo_description)
values (
  1,
  'Kenya Voluntourism',
  'Volunteer with purpose. Travel with respect.',
  'Ethical voluntourism in Kenya: transparent fees, local partnerships, and traveler safeguarding.',
  '[
    {"label": "Kenya programs", "href": "/kenya"},
    {"label": "FAQ", "href": "/faq"},
    {"label": "Blog", "href": "/blog"}
  ]'::jsonb,
  'Kenya Voluntourism — ethical volunteer programs',
  'Book trusted Kenya volunteer programs with clear pricing, pre-departure support, and optional safari add-ons.'
)
on conflict (id) do nothing;

insert into public.programs (
  slug, title, location, duration_min_weeks, duration_max_weeks, start_dates_note, min_age,
  price_from, currency, teaser, body_markdown, impact_blurb, eligibility, sdg_tags,
  featured, sort_order, published, seo_title, seo_description
) values
(
  'teaching-kenya',
  'Teaching & literacy support',
  'Nairobi',
  1, 24,
  'Starts most Mondays',
  17,
  350, 'USD',
  'Assist in underserved schools with English literacy, STEM activities, and classroom confidence.',
  E'Work alongside Kenyan educators in partner schools. Focus on small-group literacy and creative learning.\n\nWeekends are yours for cultural visits or add-on safaris.',
  'Supports Quality Education goals with community-approved lesson support.',
  array['Open mindset and cultural humility', 'Background check required for childcare-adjacent placements'],
  array['Quality Education'],
  true, 0, true,
  'Teaching volunteer program — Kenya',
  'Ethical teaching support in Nairobi schools from $350/week.'
),
(
  'childcare-kenya',
  'Childcare & early years',
  'Nairobi',
  1, 12,
  'Starts most Mondays',
  18,
  350, 'USD',
  'Play-based learning and nurturing support in partner early childhood centers.',
  E'Partner centers welcome structured play, motor skills games, and reading time. Safeguarding training is provided on arrival.',
  'Child-protection policies, vetted placements, and staff co-presence at all times.',
  array['Criminal background check', 'Reference contact'],
  array['Quality Education'],
  true, 1, true,
  'Childcare volunteering — Kenya',
  'Safeguarding-first childcare support in Nairobi.'
),
(
  'raptor-conservation-kenya',
  'Raptor conservation (Lake Naivasha)',
  'Lake Naivasha',
  2, 12,
  'Rolling starts — confirm on apply',
  18,
  1250, 'USD',
  'Hands-on rehabilitation support with licensed handlers and conservation education.',
  E'Field rotations include husbandry, enrichment, and public education sessions.',
  'Life on Land — rehabilitation with scientific oversight and ethical animal welfare standards.',
  array['Comfort with early starts', 'Tetanus up to date'],
  array['Life on Land'],
  true, 2, true,
  'Raptor conservation volunteering — Kenya',
  'Ethical wildlife volunteering at Lake Naivasha.'
)
on conflict (slug) do nothing;

-- FAQ seed lives in migration 004_faq_kenya_voluntourism.sql (SEO-focused set).
insert into public.blog_posts (slug, title, excerpt, body_markdown, published_at, published, seo_title, seo_description)
select 'ethical-voluntourism-guide', 'How to choose an ethical voluntourism program',
  'Red flags, green flags, and questions to ask any operator before you pay.',
  E'Look for transparent budgets, local hiring ratios, and child-protection policies.',
  now(), true,
  'Ethical voluntourism guide',
  'Practical checklist before booking abroad.'
where not exists (select 1 from public.blog_posts where slug = 'ethical-voluntourism-guide');

insert into public.addon_tours (slug, title, summary, duration_label, from_price, currency, published, sort_order)
select 'mara-weekend', 'Masai Mara weekend safari', 'Joining safari with reputable operators; park fees may apply separately.', '2N/3D', 480, 'USD', true, 0
where not exists (select 1 from public.addon_tours where slug = 'mara-weekend');

insert into public.addon_tours (slug, title, summary, duration_label, from_price, currency, published, sort_order)
select 'lakes-weekend', 'Lake Nakuru & Naivasha', 'Flamingos, rhino sanctuary viewpoints, and Rift Valley vistas.', '1N/2D', 320, 'USD', true, 1
where not exists (select 1 from public.addon_tours where slug = 'lakes-weekend');
