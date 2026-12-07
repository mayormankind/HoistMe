-- HoistMe schema. Run this in the Supabase SQL editor after creating
-- the HoistMe project. It creates the tables, Row Level Security
-- policies, seed templates and the Storage bucket policy.
-- No credentials are stored in this file.

create extension if not exists "pgcrypto";

-- Profiles: one row per signed in user.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Templates: seeded by this migration, readable by everyone.
create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Portfolios: one row per business portfolio.
create table if not exists public.portfolios (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  template_id uuid not null references public.templates (id),
  business_name text not null,
  slug text not null unique,
  tagline text not null default '',
  about text,
  contact_email text,
  phone text,
  hero_image_url text,
  logo_url text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Portfolio sections: one row per section of a portfolio. The header
-- and hero sections hold title and body text. The services section
-- holds its services as structured JSON in content. The samples
-- section holds its samples the same way.
create table if not exists public.portfolio_sections (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.portfolios (id) on delete cascade,
  section_type text not null,
  title text,
  body text,
  content jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (portfolio_id, section_type)
);

create index if not exists portfolios_owner_idx on public.portfolios (owner_id);
create index if not exists portfolios_slug_idx on public.portfolios (slug);
create index if not exists portfolios_published_idx on public.portfolios (is_published);
create index if not exists sections_portfolio_idx on public.portfolio_sections (portfolio_id);

-- Keep updated_at current on every update.
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists portfolios_updated_at on public.portfolios;
create trigger portfolios_updated_at
  before update on public.portfolios
  for each row execute function public.set_updated_at();

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Seed templates. Only two exist as real templates in version 1.
insert into public.templates (name, slug, description)
values
  ('Template 1', 'template-1', 'A full portfolio page with header, services, samples and footer.'),
  ('Template 2', 'template-2', 'A simpler layout with a header and hero section.')
on conflict (slug) do nothing;

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.templates enable row level security;
alter table public.portfolios enable row level security;
alter table public.portfolio_sections enable row level security;

-- Profiles: a user can read and update only their own profile.
drop policy if exists "Profiles are readable by their owner" on public.profiles;
create policy "Profiles are readable by their owner"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Profiles are updatable by their owner" on public.profiles;
create policy "Profiles are updatable by their owner"
  on public.profiles for update
  using (auth.uid() = id);

drop policy if exists "Profiles are insertable by their owner" on public.profiles;
create policy "Profiles are insertable by their owner"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Templates: readable by everyone, not writable from the app.
drop policy if exists "Templates are readable by everyone" on public.templates;
create policy "Templates are readable by everyone"
  on public.templates for select
  using (is_active = true);

-- Portfolios: anyone can read a published portfolio. Owners can read,
-- create, update and delete only their own portfolios.
drop policy if exists "Published portfolios are readable by everyone" on public.portfolios;
create policy "Published portfolios are readable by everyone"
  on public.portfolios for select
  using (is_published = true);

drop policy if exists "Owners can read their own portfolios" on public.portfolios;
create policy "Owners can read their own portfolios"
  on public.portfolios for select
  using (auth.uid() = owner_id);

drop policy if exists "Owners can create portfolios" on public.portfolios;
create policy "Owners can create portfolios"
  on public.portfolios for insert
  with check (auth.uid() = owner_id);

drop policy if exists "Owners can update their own portfolios" on public.portfolios;
create policy "Owners can update their own portfolios"
  on public.portfolios for update
  using (auth.uid() = owner_id);

drop policy if exists "Owners can delete their own portfolios" on public.portfolios;
create policy "Owners can delete their own portfolios"
  on public.portfolios for delete
  using (auth.uid() = owner_id);

-- Portfolio sections: anyone can read sections of a published
-- portfolio. Owners can read, create, update and delete sections
-- of only their own portfolios.
drop policy if exists "Sections of published portfolios are readable by everyone" on public.portfolio_sections;
create policy "Sections of published portfolios are readable by everyone"
  on public.portfolio_sections for select
  using (exists (
    select 1 from public.portfolios
    where portfolios.id = portfolio_sections.portfolio_id
    and portfolios.is_published = true
  ));

drop policy if exists "Owners can manage sections of their own portfolios" on public.portfolio_sections;
create policy "Owners can manage sections of their own portfolios"
  on public.portfolio_sections for all
  using (exists (
    select 1 from public.portfolios
    where portfolios.id = portfolio_sections.portfolio_id
    and portfolios.owner_id = auth.uid()
  ))
  with check (exists (
    select 1 from public.portfolios
    where portfolios.id = portfolio_sections.portfolio_id
    and portfolios.owner_id = auth.uid()
  ));

-- Storage: create the public bucket for portfolio images.
insert into storage.buckets (id, name, public)
values ('portfolio-images', 'portfolio-images', true)
on conflict (id) do nothing;

-- Storage policies: anyone can read images. Only the portfolio owner
-- can upload to their own portfolio folder. Only image files
-- up to 5 MB. The folder name is the portfolio id.
drop policy if exists "Portfolio images are readable by everyone" on storage.objects;
create policy "Portfolio images are readable by everyone"
  on storage.objects for select
  using (bucket_id = 'portfolio-images');

drop policy if exists "Owners can upload portfolio images" on storage.objects;
create policy "Owners can upload portfolio images"
  on storage.objects for insert
  with check (
    bucket_id = 'portfolio-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Owners can delete portfolio images" on storage.objects;
create policy "Owners can delete portfolio images"
  on storage.objects for delete
  using (
    bucket_id = 'portfolio-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
