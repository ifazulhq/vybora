-- VYBORA Phase 7: Discovery, Scheduled Events & RSVP
-- Apply this migration in your Supabase SQL Editor AFTER Phases 2, 3, and 4 migrations.

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 100),
  description text not null default '' check (char_length(description) <= 500),
  category text not null default 'Watch Party' check (char_length(category) <= 32),
  visibility text not null default 'public' check (visibility in ('public', 'private')),
  starts_at timestamptz not null,
  ends_at timestamptz,
  host_id uuid not null references public.profiles (id) on delete cascade,
  room_id uuid references public.watch_rooms (id) on delete set null,
  community_id uuid references public.communities (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_events_visibility_starts on public.events (visibility, starts_at asc);

drop trigger if exists set_events_updated_at on public.events;
create trigger set_events_updated_at
  before update on public.events
  for each row execute function public.handle_updated_at();

create table if not exists public.event_rsvps (
  event_id uuid not null references public.events (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'going' check (status in ('going', 'interested')),
  created_at timestamptz not null default now(),
  primary key (event_id, user_id)
);

create index if not exists idx_event_rsvps_user on public.event_rsvps (user_id);

alter table public.events enable row level security;
alter table public.event_rsvps enable row level security;

-- Events RLS: public events are visible to signed-in users; private only to host or community members
drop policy if exists "View public or accessible events" on public.events;
create policy "View public or accessible events"
  on public.events for select
  using (
    visibility = 'public'
    or host_id = auth.uid()
    or (community_id is not null and public.is_community_member(community_id, auth.uid()))
  );

drop policy if exists "Authenticated users create events" on public.events;
create policy "Authenticated users create events"
  on public.events for insert
  with check (auth.uid() = host_id);

drop policy if exists "Hosts update own events" on public.events;
create policy "Hosts update own events"
  on public.events for update
  using (auth.uid() = host_id)
  with check (auth.uid() = host_id);

drop policy if exists "Hosts delete own events" on public.events;
create policy "Hosts delete own events"
  on public.events for delete
  using (auth.uid() = host_id);

-- RSVPs RLS
drop policy if exists "View RSVPs for accessible events" on public.event_rsvps;
create policy "View RSVPs for accessible events"
  on public.event_rsvps for select
  using (
    user_id = auth.uid()
    or exists (
      select 1 from public.events e
      where e.id = event_id
        and (e.visibility = 'public' or e.host_id = auth.uid())
    )
  );

drop policy if exists "Users manage own RSVPs" on public.event_rsvps;
create policy "Users manage own RSVPs"
  on public.event_rsvps for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
