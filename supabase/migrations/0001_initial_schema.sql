-- Proofly Initial Database Schema & Security Policies
-- Run this migration in your Supabase SQL Editor or via `supabase db push`.

-- ---------------------------------------------------------------------------
-- 1. Extensions & Helpers
-- ---------------------------------------------------------------------------
create extension if not exists "pgcrypto";

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- 2. Tables
-- ---------------------------------------------------------------------------

-- Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text unique,
  full_name text not null default '',
  headline text not null default '',
  bio text not null default '',
  avatar_url text,
  website text,
  location text,
  contact_email text,
  social_links jsonb not null default '{}'::jsonb,
  featured_skills text[] not null default '{}'::text[],
  template text not null default 'minimal' check (template in ('minimal', 'editorial', 'showcase')),
  plan text not null default 'free' check (plan in ('free', 'pro')),
  hide_branding boolean not null default false,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint username_format check (
    username is null or (
      username = lower(username)
      and username ~ '^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$'
    )
  ),
  constraint website_scheme check (
    website is null or website = '' or website ~ '^https?://'
  )
);

create index if not exists idx_profiles_username on public.profiles (username);

-- Projects (Case Studies)
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(trim(title)) between 2 and 140),
  slug text not null check (slug = lower(slug) and slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  description text not null default '',
  problem text not null default '',
  solution text not null default '',
  implementation_details text not null default '',
  outcomes text[] not null default '{}'::text[],
  tech_stack text[] not null default '{}'::text[],
  cover_image text,
  screenshots text[] not null default '{}'::text[],
  live_url text,
  github_url text,
  category text not null default 'Web Application',
  status text not null default 'draft' check (status in ('draft', 'published')),
  is_featured boolean not null default false,
  view_count integer not null default 0 check (view_count >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, slug),
  constraint live_url_scheme check (
    live_url is null or live_url = '' or live_url ~ '^https?://'
  ),
  constraint github_url_scheme check (
    github_url is null or github_url = '' or github_url ~ '^https?://'
  )
);

create index if not exists idx_projects_user_id on public.projects (user_id);
create index if not exists idx_projects_status on public.projects (status);
create index if not exists idx_projects_user_status on public.projects (user_id, status);
create index if not exists idx_projects_slug on public.projects (slug);

-- Testimonial Requests (stores ONLY SHA-256 hash of cryptographically random token)
create table if not exists public.testimonial_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  project_id uuid not null references public.projects (id) on delete cascade,
  client_name text not null default '',
  client_email text,
  token_hash text not null unique check (char_length(token_hash) = 64),
  expires_at timestamptz not null,
  submitted_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_testimonial_requests_user_id on public.testimonial_requests (user_id);
create index if not exists idx_testimonial_requests_project_id on public.testimonial_requests (project_id);
create index if not exists idx_testimonial_requests_token_hash on public.testimonial_requests (token_hash);

-- Testimonials
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  project_id uuid not null references public.projects (id) on delete cascade,
  request_id uuid unique references public.testimonial_requests (id) on delete set null,
  client_name text not null check (char_length(trim(client_name)) between 2 and 120),
  client_role text not null default '',
  company text not null default '',
  client_email text,
  feedback text not null check (char_length(trim(feedback)) between 10 and 2500),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_testimonials_user_id on public.testimonials (user_id);
create index if not exists idx_testimonials_project_id on public.testimonials (project_id);
create index if not exists idx_testimonials_status on public.testimonials (status);

-- Public-safe view that NEVER exposes client_email or internal request_id
create or replace view public.public_testimonials as
select
  t.id,
  t.user_id,
  t.project_id,
  t.client_name,
  t.client_role,
  t.company,
  t.feedback,
  t.status,
  t.created_at
from public.testimonials t
where t.status = 'approved';

grant select on public.public_testimonials to anon, authenticated;

-- Subscriptions (Razorpay-ready billing foundation)
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  plan text not null default 'free' check (plan in ('free', 'pro')),
  status text not null default 'inactive' check (status in ('inactive', 'trialing', 'active', 'past_due', 'cancelled')),
  provider text not null default 'razorpay' check (provider in ('razorpay')),
  provider_customer_id text,
  provider_subscription_id text unique,
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_subscriptions_user_id on public.subscriptions (user_id);

-- Idempotent Payment Webhook Log (service role only)
create table if not exists public.payment_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null default 'razorpay',
  event_id text not null unique,
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  processed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

-- Lightweight Analytics Events
create table if not exists public.profile_events (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  project_id uuid references public.projects (id) on delete cascade,
  event_type text not null check (event_type in ('profile_view', 'project_view', 'link_click')),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_profile_events_profile_created on public.profile_events (profile_id, created_at desc);

-- Server-side Rate Limiting for Public Submissions & Analytics
create table if not exists public.submission_rate_limits (
  key text primary key,
  count integer not null default 1,
  window_start timestamptz not null default timezone('utc', now())
);

-- ---------------------------------------------------------------------------
-- 3. Updated-at & Auth Signup Triggers
-- ---------------------------------------------------------------------------

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists set_projects_updated_at on public.projects;
create trigger set_projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

drop trigger if exists set_testimonials_updated_at on public.testimonials;
create trigger set_testimonials_updated_at
  before update on public.testimonials
  for each row execute function public.set_updated_at();

drop trigger if exists set_subscriptions_updated_at on public.subscriptions;
create trigger set_subscriptions_updated_at
  before update on public.subscriptions
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do nothing;

  insert into public.subscriptions (user_id, plan, status, provider)
  values (new.id, 'free', 'inactive', 'razorpay')
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Helper function to safely increment project views (called from server route only)
create or replace function public.increment_project_view(p_project_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.projects
  set view_count = view_count + 1
  where id = p_project_id and status = 'published';
$$;

revoke execute on function public.increment_project_view(uuid) from public, anon, authenticated;
grant execute on function public.increment_project_view(uuid) to service_role;

-- Prevent clients from escalating plan or hide_branding directly via profile updates
create or replace function public.protect_profile_billing_columns()
returns trigger
language plpgsql
as $$
begin
  if current_user in ('authenticated', 'anon') then
    if new.plan is distinct from old.plan then
      new.plan = old.plan;
    end if;
    if old.plan <> 'pro' and new.hide_branding = true then
      new.hide_branding = false;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_billing on public.profiles;
create trigger protect_profile_billing
  before update on public.profiles
  for each row execute function public.protect_profile_billing_columns();

-- ---------------------------------------------------------------------------
-- 4. Row Level Security (RLS)
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.testimonial_requests enable row level security;
alter table public.testimonials enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payment_events enable row level security;
alter table public.profile_events enable row level security;
alter table public.submission_rate_limits enable row level security;

-- Lock down sensitive tables completely from anon
revoke all on public.testimonial_requests from anon;
revoke all on public.testimonials from anon;
revoke all on public.subscriptions from anon;
revoke all on public.payment_events from anon, authenticated;
revoke all on public.submission_rate_limits from anon, authenticated;
revoke all on public.profile_events from anon;

-- Profiles policies
drop policy if exists "Public profiles are viewable by everyone" on public.profiles;
create policy "Public profiles are viewable by everyone"
  on public.profiles for select
  using (username is not null or auth.uid() = id);

drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Projects policies
drop policy if exists "Published projects are viewable by everyone" on public.projects;
create policy "Published projects are viewable by everyone"
  on public.projects for select
  using (status = 'published' or auth.uid() = user_id);

drop policy if exists "Users can create own projects" on public.projects;
create policy "Users can create own projects"
  on public.projects for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own projects" on public.projects;
create policy "Users can update own projects"
  on public.projects for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own projects" on public.projects;
create policy "Users can delete own projects"
  on public.projects for delete
  to authenticated
  using (auth.uid() = user_id);

-- Testimonial requests policies (OWNER ONLY — never exposed publicly)
drop policy if exists "Users can view own testimonial requests" on public.testimonial_requests;
create policy "Users can view own testimonial requests"
  on public.testimonial_requests for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can create own testimonial requests" on public.testimonial_requests;
create policy "Users can create own testimonial requests"
  on public.testimonial_requests for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = auth.uid()
    )
  );

drop policy if exists "Users can update own testimonial requests" on public.testimonial_requests;
create policy "Users can update own testimonial requests"
  on public.testimonial_requests for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own testimonial requests" on public.testimonial_requests;
create policy "Users can delete own testimonial requests"
  on public.testimonial_requests for delete
  to authenticated
  using (auth.uid() = user_id);

-- Testimonials policies (anon MUST use public.public_testimonials view)
drop policy if exists "Owners can view own testimonials" on public.testimonials;
create policy "Owners can view own testimonials"
  on public.testimonials for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Owners can update own testimonials" on public.testimonials;
create policy "Owners can update own testimonials"
  on public.testimonials for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Owners can delete own testimonials" on public.testimonials;
create policy "Owners can delete own testimonials"
  on public.testimonials for delete
  to authenticated
  using (auth.uid() = user_id);

-- Subscriptions policies (read-only for owner; writes strictly via service role webhook)
drop policy if exists "Owners can view own subscription" on public.subscriptions;
create policy "Owners can view own subscription"
  on public.subscriptions for select
  to authenticated
  using (auth.uid() = user_id);

-- Profile events policies (read-only for owner; inserts strictly via server route)
drop policy if exists "Owners can view own analytics events" on public.profile_events;
create policy "Owners can view own analytics events"
  on public.profile_events for select
  to authenticated
  using (auth.uid() = profile_id);

-- ---------------------------------------------------------------------------
-- 5. Supabase Storage Buckets & Policies
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  5242880, -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'project-media',
  'project-media',
  true,
  10485760, -- 10 MB
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 10485760,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

-- Avatars storage policies
drop policy if exists "Avatar images are publicly readable" on storage.objects;
create policy "Avatar images are publicly readable"
  on storage.objects for select
  using (bucket_id = 'avatars');

drop policy if exists "Users can upload own avatar" on storage.objects;
create policy "Users can upload own avatar"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can update own avatar" on storage.objects;
create policy "Users can update own avatar"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can delete own avatar" on storage.objects;
create policy "Users can delete own avatar"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Project media storage policies
drop policy if exists "Project media is publicly readable" on storage.objects;
create policy "Project media is publicly readable"
  on storage.objects for select
  using (bucket_id = 'project-media');

drop policy if exists "Users can upload own project media" on storage.objects;
create policy "Users can upload own project media"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'project-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can update own project media" on storage.objects;
create policy "Users can update own project media"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'project-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can delete own project media" on storage.objects;
create policy "Users can delete own project media"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'project-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
