-- LOKAEYTE database schema for Supabase (PostgreSQL)
-- Run the entire script in Supabase Dashboard > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text,
  area text,
  description text,
  image_url text,
  price_level text,
  tag text,
  website_url text,
  instagram_url text,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  business_name text,
  description text,
  price numeric(12,2) not null default 0,
  image_url text,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.people (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text,
  bio text,
  image_url text,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  venue text,
  area text,
  starts_at timestamptz,
  description text,
  image_url text,
  ticket_url text,
  price numeric(12,2) default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text,
  organiser text,
  deadline date,
  description text,
  application_url text,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  submission_type text not null default 'general',
  created_at timestamptz not null default now()
);

create index if not exists businesses_published_idx on public.businesses(is_published, created_at desc);
create index if not exists products_published_idx on public.products(is_published, created_at desc);
create index if not exists events_starts_idx on public.events(starts_at);
create index if not exists submissions_created_idx on public.submissions(created_at desc);

-- The API uses the service-role key only in server-side Vercel functions.
-- Never expose SUPABASE_SERVICE_ROLE_KEY in browser code.
alter table public.businesses enable row level security;
alter table public.products enable row level security;
alter table public.people enable row level security;
alter table public.events enable row level security;
alter table public.opportunities enable row level security;
alter table public.submissions enable row level security;

-- No anon policies are created: direct browser access is blocked.
-- Vercel API functions access the database using the server-only service-role key.
