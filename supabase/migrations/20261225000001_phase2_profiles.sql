-- VYBORA Phase 2: Profiles, User Preferences & Row Level Security
-- Apply this migration in your Supabase SQL Editor (or via Supabase CLI).

create extension if not exists pgcrypto;

-- Profiles table (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text unique check (
    username is null or (
      char_length(username) between 3 and 24
      and username ~ '^[a-z0-9_]+$'
    )
  ),
  display_name text not null default '' check (char_length(display_name) <= 50),
  bio text not null default '' check (char_length(bio) <= 280),
  avatar_url text check (avatar_url is null or char_length(avatar_url) <= 500),
  banner_url text check (banner_url is null or char_length(banner_url) <= 500),
  status text not null default 'online' check (status in ('online', 'idle', 'dnd', 'offline')),
  profile_visibility text not null default 'public' check (profile_visibility in ('public', 'friends', 'private')),
  activity_visibility text not null default 'friends' check (activity_visibility in ('public', 'friends', 'hidden')),
  presence_visible boolean not null default true,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- User preferences table (1:1 with auth.users)
create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users (id) on delete cascade,
  reduced_motion boolean not null default false,
  ambient_sound_enabled boolean not null default false,
  ambient_sound_volume numeric(3, 2) not null default 0.20 check (ambient_sound_volume between 0 and 1),
  notifications_enabled boolean not null default true,
  updated_at timestamptz not null default now()
);

-- Keep updated_at current
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

drop trigger if exists set_user_preferences_updated_at on public.user_preferences;
create trigger set_user_preferences_updated_at
  before update on public.user_preferences
  for each row execute function public.handle_updated_at();

-- Automatically create profile & preferences rows when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  raw_name text;
begin
  raw_name := coalesce(
    new.raw_user_meta_data ->> 'display_name',
    new.raw_user_meta_data ->> 'full_name',
    split_part(coalesce(new.email, ''), '@', 1),
    'Explorer'
  );

  insert into public.profiles (id, display_name)
  values (new.id, left(raw_name, 50))
  on conflict (id) do nothing;

  insert into public.user_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;

-- Profiles policies
drop policy if exists "Public profiles are viewable" on public.profiles;
create policy "Public profiles are viewable"
  on public.profiles for select
  using (profile_visibility = 'public' or auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- User preferences policies (private to owner)
drop policy if exists "Users can view own preferences" on public.user_preferences;
create policy "Users can view own preferences"
  on public.user_preferences for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own preferences" on public.user_preferences;
create policy "Users can insert own preferences"
  on public.user_preferences for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own preferences" on public.user_preferences;
create policy "Users can update own preferences"
  on public.user_preferences for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Helpful index for username lookups
create index if not exists idx_profiles_username on public.profiles (username);
