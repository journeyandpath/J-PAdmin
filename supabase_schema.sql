-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. TOURS TABLE
create table public.tours (
  id uuid primary key default uuid_generate_v4(),
  slug text unique not null,
  title text not null,
  tagline text,
  description text,
  price numeric not null default 0,
  duration text,
  group_size text,
  tour_type text,
  images text[] default array[]::text[], -- First image is cover
  overview jsonb default '{}'::jsonb, -- { whatMakesSpecial, bestFor[], travelStyle }
  highlights text[] default array[]::text[],
  itinerary jsonb default '[]'::jsonb, -- Array of Day objects
  inclusions jsonb default '{}'::jsonb, -- { included[], notIncluded[] }
  pricing_details jsonb default '{}'::jsonb, -- { explanation, factors[], addOns[] }
  meta jsonb default '{}'::jsonb, -- { visaInfo, cancellationPolicy, paymentOptions[] }
  featured_reviews jsonb default '[]'::jsonb,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. SECTIONS TABLE
-- Manages homepage sections like "Popular Destinations", "Budget Trips"
create table public.sections (
  id text primary key, -- e.g., 'popular_destinations', 'budget_summer_trips'
  title text not null,
  subtitle text,
  type text default 'grid', -- 'grid', 'carousel', 'bento'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. SECTION ITEMS TABLE
-- Join table to link Tours to Sections with ordering and overrides
create table public.section_items (
  id uuid primary key default uuid_generate_v4(),
  section_id text references public.sections(id) on delete cascade not null,
  tour_id uuid references public.tours(id) on delete cascade not null,
  sort_order integer default 0,
  override_title text, -- Optional: Different title for this section context
  override_image text, -- Optional: Different cover image for this section
  override_price text, -- Optional: Visual string override e.g., "From ₹15k"
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. TESTIMONIALS TABLE
create table public.testimonials (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  location text,
  rating integer default 5,
  comment text not null,
  avatar_url text,
  is_featured boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 5. ENQUIRIES TABLE
create table public.enquiries (
  id uuid primary key default uuid_generate_v4(),
  tour_id uuid references public.tours(id) on delete set null, -- Optional link to specific tour
  customer_name text not null,
  email text not null,
  phone text,
  message text,
  status text default 'new', -- 'new', 'contacted', 'booked', 'closed'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- STORAGE BUCKETS (Instructions for Manual Setup)
-- Create a public bucket named 'tours'
-- Create a public bucket named 'avatars'

-- RLS POLICIES (Basic Setup - Refine for production)
alter table public.tours enable row level security;
alter table public.sections enable row level security;
alter table public.section_items enable row level security;
alter table public.testimonials enable row level security;
alter table public.enquiries enable row level security;

-- Allow public read access to content
create policy "Public tours are viewable by everyone" on public.tours for select using (true);
create policy "Public sections are viewable by everyone" on public.sections for select using (true);
create policy "Public section items are viewable by everyone" on public.section_items for select using (true);
create policy "Public testimonials are viewable by everyone" on public.testimonials for select using (true);

-- Allow authenticated users (Admins) full access
create policy "Admins can do everything on tours" on public.tours for all using (auth.role() = 'authenticated');
create policy "Admins can do everything on sections" on public.sections for all using (auth.role() = 'authenticated');
create policy "Admins can do everything on section items" on public.section_items for all using (auth.role() = 'authenticated');
create policy "Admins can do everything on testimonials" on public.testimonials for all using (auth.role() = 'authenticated');
create policy "Admins can do everything on enquiries" on public.enquiries for all using (auth.role() = 'authenticated');

-- Allow public to create enquiries (Contact Form)
create policy "Everyone can create enquiries" on public.enquiries for insert with check (true);
alter table public.section_items add column override_slug text;

create table public.destinations (
  id uuid not null default gen_random_uuid(),
  slug text not null,
  name text not null,
  image text not null,
  price numeric not null,
  content jsonb default '{}'::jsonb,
  is_active boolean default true,
  sort_order integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  constraint destinations_pkey primary key (id),
  constraint destinations_slug_key unique (slug)
);
alter table public.destinations enable row level security;
create policy "Enable all access for all users" on public.destinations for all using (true) with check (true);


drop policy if exists "Enable read access for all users" on public.destinations;
drop policy if exists "Enable all access for authenticated users" on public.destinations;
create policy "Enable all access for all users" on public.destinations for all using (true) with check (true);

