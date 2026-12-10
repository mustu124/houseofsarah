-- =====================================================================
-- House of Sarah: database schema
-- Run in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run.
-- Then run supabase/seed.sql. Safe to re-run.
-- Admin-user setup steps are at the bottom of this file.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------

-- Who may use the admin panel.
create table if not exists public.admin_users (
  user_id     uuid primary key references auth.users(id) on delete cascade,
  created_at  timestamptz not null default now()
);

-- Single row (id = 1) of site-wide settings.
create table if not exists public.site_settings (
  id                   integer primary key default 1 check (id = 1),
  brand_name           text not null default 'House of Sarah',
  logo_url             text,
  whatsapp_number      text not null default '' check (whatsapp_number ~ '^[0-9]*$'),  -- digits only, with country code
  whatsapp_greeting    text not null default 'Hello House of Sarah!',
  currency_symbol      text not null default '₹',
  announcement         text,                                     -- null = no announcement bar
  free_gift_threshold  integer check (free_gift_threshold is null or free_gift_threshold > 0),  -- in rupees; null = off
  footer_text          text,
  contact_hours        text,
  contact_email        text,
  contact_phone        text,
  instagram_url        text,
  size_chart_url       text,
  updated_at           timestamptz not null default now()
);

create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  image_url   text,
  position    integer not null default 0,
  is_visible  boolean not null default true
);

create table if not exists public.products (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  slug         text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description  text not null default '',
  price_inr    integer not null check (price_inr >= 0),            -- whole rupees
  category_id  uuid references public.categories(id) on delete set null,
  images       text[] not null default '{}',                      -- first image = main photo
  sizes        text[] not null default '{}',
  is_active    boolean not null default true,                     -- false = hidden from the shop
  is_new       boolean not null default false,
  position     integer not null default 0,
  created_at   timestamptz not null default now()
);

create index if not exists products_active_position_idx on public.products (is_active, position);
create index if not exists products_category_idx        on public.products (category_id);

-- Home page building blocks, rendered in `position` order.
-- `config` holds the type-specific content (see src/lib/seed.js for examples).
create table if not exists public.homepage_sections (
  id          uuid primary key default gen_random_uuid(),
  type        text not null constraint homepage_sections_type_check
              check (type in ('hero', 'marquee', 'category_grid', 'product_grid', 'banner', 'text', 'gallery', 'reviews', 'whatsapp_cta')),
  title       text,
  config      jsonb not null default '{}'::jsonb,
  position    integer not null default 0,
  is_visible  boolean not null default true
);

create index if not exists homepage_sections_position_idx on public.homepage_sections (position);

-- Keep the list of section types current when this file is re-run on an
-- existing database (create table above does nothing if the table exists).
alter table public.homepage_sections drop constraint if exists homepage_sections_type_check;
alter table public.homepage_sections add constraint homepage_sections_type_check
  check (type in ('hero', 'marquee', 'category_grid', 'product_grid', 'banner', 'text', 'gallery', 'reviews', 'whatsapp_cta'));

-- ---------------------------------------------------------------------
-- updated_at on site_settings
-- ---------------------------------------------------------------------

create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists site_settings_touch on public.site_settings;
create trigger site_settings_touch before update on public.site_settings
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- Admin check
-- security definer: reads admin_users regardless of the caller's RLS.
-- ---------------------------------------------------------------------

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------
-- Row Level Security
-- Public read of visible rows only. "anon" is the Postgres role used for
-- requests made with the publishable key and no signed-in user.
-- Admins additionally read hidden rows, so they can edit them.
-- Only admins insert, update or delete.
-- ---------------------------------------------------------------------

alter table public.admin_users       enable row level security;
alter table public.site_settings     enable row level security;
alter table public.categories        enable row level security;
alter table public.products          enable row level security;
alter table public.homepage_sections enable row level security;

-- Table privileges for the API roles. Newer Supabase projects no longer grant
-- these automatically, and without them every request fails with
-- "permission denied for table". The policies below still decide which rows
-- each role can see or change.
grant usage on schema public to anon, authenticated;
grant select on public.site_settings, public.categories, public.products, public.homepage_sections to anon, authenticated;
grant insert, update, delete on public.site_settings, public.categories, public.products, public.homepage_sections to authenticated;
grant select on public.admin_users to authenticated;

-- admin_users: a user can read only their own row. No write policies:
-- rows are added from the SQL editor only (see the bottom of this file).
drop policy if exists "admin_users read own" on public.admin_users;
create policy "admin_users read own" on public.admin_users
  for select to authenticated using (user_id = auth.uid());

-- site_settings: one public row, no visibility flag.
drop policy if exists "site_settings public read" on public.site_settings;
drop policy if exists "site_settings admin insert" on public.site_settings;
drop policy if exists "site_settings admin update" on public.site_settings;
drop policy if exists "site_settings admin delete" on public.site_settings;
create policy "site_settings public read"  on public.site_settings for select to anon, authenticated using (true);
create policy "site_settings admin insert" on public.site_settings for insert to authenticated with check (public.is_admin());
create policy "site_settings admin update" on public.site_settings for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "site_settings admin delete" on public.site_settings for delete to authenticated using (public.is_admin());

-- categories
drop policy if exists "categories public read" on public.categories;
drop policy if exists "categories admin read" on public.categories;
drop policy if exists "categories admin insert" on public.categories;
drop policy if exists "categories admin update" on public.categories;
drop policy if exists "categories admin delete" on public.categories;
create policy "categories public read"  on public.categories for select to anon, authenticated using (is_visible);
create policy "categories admin read"   on public.categories for select to authenticated using (public.is_admin());
create policy "categories admin insert" on public.categories for insert to authenticated with check (public.is_admin());
create policy "categories admin update" on public.categories for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "categories admin delete" on public.categories for delete to authenticated using (public.is_admin());

-- products
drop policy if exists "products public read" on public.products;
drop policy if exists "products admin read" on public.products;
drop policy if exists "products admin insert" on public.products;
drop policy if exists "products admin update" on public.products;
drop policy if exists "products admin delete" on public.products;
create policy "products public read"  on public.products for select to anon, authenticated using (is_active);
create policy "products admin read"   on public.products for select to authenticated using (public.is_admin());
create policy "products admin insert" on public.products for insert to authenticated with check (public.is_admin());
create policy "products admin update" on public.products for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "products admin delete" on public.products for delete to authenticated using (public.is_admin());

-- homepage_sections
drop policy if exists "sections public read" on public.homepage_sections;
drop policy if exists "sections admin read" on public.homepage_sections;
drop policy if exists "sections admin insert" on public.homepage_sections;
drop policy if exists "sections admin update" on public.homepage_sections;
drop policy if exists "sections admin delete" on public.homepage_sections;
create policy "sections public read"  on public.homepage_sections for select to anon, authenticated using (is_visible);
create policy "sections admin read"   on public.homepage_sections for select to authenticated using (public.is_admin());
create policy "sections admin insert" on public.homepage_sections for insert to authenticated with check (public.is_admin());
create policy "sections admin update" on public.homepage_sections for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "sections admin delete" on public.homepage_sections for delete to authenticated using (public.is_admin());

-- ---------------------------------------------------------------------
-- Storage: public bucket "media"
-- Images are compressed to WebP in the admin panel before upload.
-- PNG is allowed for logos that need transparency. Max 3 MB per file.
-- ---------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 3145728, array['image/webp', 'image/png', 'image/jpeg'])
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media public read"  on storage.objects;
drop policy if exists "media admin insert" on storage.objects;
drop policy if exists "media admin update" on storage.objects;
drop policy if exists "media admin delete" on storage.objects;
create policy "media public read"  on storage.objects for select to anon, authenticated using (bucket_id = 'media');
create policy "media admin insert" on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.is_admin());
create policy "media admin update" on storage.objects for update to authenticated using (bucket_id = 'media' and public.is_admin()) with check (bucket_id = 'media' and public.is_admin());
create policy "media admin delete" on storage.objects for delete to authenticated using (bucket_id = 'media' and public.is_admin());

-- Realtime is intentionally NOT enabled for any table.

-- =====================================================================
-- CREATE THE ADMIN USER (do this once, after running this file)
--
-- 1. Supabase dashboard -> Authentication -> Sign In / Providers:
--    keep "Email" enabled and turn OFF "Allow new users to sign up",
--    so nobody else can create an account.
-- 2. Authentication -> Users -> "Add user" -> "Create new user":
--    enter the owner's email and a strong password, tick
--    "Auto Confirm User", then click "Create user".
-- 3. Click the new user and copy their "User UID".
-- 4. SQL Editor -> New query, paste the line below, replace the
--    placeholder with that UID, and Run:
--
--      insert into public.admin_users (user_id) values ('PASTE-USER-UID-HERE');
--
-- 5. The owner can now sign in at https://<your-site>/admin
--    To remove an admin:  delete from public.admin_users where user_id = '...';
-- =====================================================================
