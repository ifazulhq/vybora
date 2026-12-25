-- VYBORA Phase 8: Collaborative Watchlists & Watch-Room Polls
-- Apply this migration in your Supabase SQL Editor AFTER Phases 2, 3, 4, and 7 migrations.

create table if not exists public.watchlists (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 2 and 80),
  description text not null default '' check (char_length(description) <= 300),
  visibility text not null default 'private' check (visibility in ('public', 'private')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists set_watchlists_updated_at on public.watchlists;
create trigger set_watchlists_updated_at
  before update on public.watchlists
  for each row execute function public.handle_updated_at();

create table if not exists public.watchlist_items (
  id uuid primary key default gen_random_uuid(),
  watchlist_id uuid not null references public.watchlists (id) on delete cascade,
  added_by uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 100),
  youtube_video_id text not null check (youtube_video_id ~ '^[A-Za-z0-9_-]{11}$'),
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_watchlist_items_list on public.watchlist_items (watchlist_id, position, created_at);

create table if not exists public.room_polls (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.watch_rooms (id) on delete cascade,
  created_by uuid not null references public.profiles (id) on delete cascade,
  question text not null check (char_length(question) between 3 and 160),
  options jsonb not null check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) between 2 and 5),
  is_open boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_room_polls_room on public.room_polls (room_id, created_at desc);

create table if not exists public.room_poll_votes (
  poll_id uuid not null references public.room_polls (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  option_index integer not null check (option_index between 0 and 4),
  created_at timestamptz not null default now(),
  primary key (poll_id, user_id)
);

-- RLS
alter table public.watchlists enable row level security;
alter table public.watchlist_items enable row level security;
alter table public.room_polls enable row level security;
alter table public.room_poll_votes enable row level security;

drop policy if exists "View public or own watchlists" on public.watchlists;
create policy "View public or own watchlists"
  on public.watchlists for select
  using (visibility = 'public' or owner_id = auth.uid());

drop policy if exists "Users manage own watchlists" on public.watchlists;
create policy "Users manage own watchlists"
  on public.watchlists for all
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

drop policy if exists "View items of accessible watchlists" on public.watchlist_items;
create policy "View items of accessible watchlists"
  on public.watchlist_items for select
  using (
    exists (
      select 1 from public.watchlists w
      where w.id = watchlist_id and (w.visibility = 'public' or w.owner_id = auth.uid())
    )
  );

drop policy if exists "Owners manage watchlist items" on public.watchlist_items;
create policy "Owners manage watchlist items"
  on public.watchlist_items for all
  using (
    exists (
      select 1 from public.watchlists w
      where w.id = watchlist_id and w.owner_id = auth.uid()
    )
  )
  with check (
    added_by = auth.uid()
    and exists (
      select 1 from public.watchlists w
      where w.id = watchlist_id and w.owner_id = auth.uid()
    )
  );

drop policy if exists "Participants view room polls" on public.room_polls;
create policy "Participants view room polls"
  on public.room_polls for select
  using (public.is_room_participant(room_id, auth.uid()));

drop policy if exists "Host and co-host create room polls" on public.room_polls;
create policy "Host and co-host create room polls"
  on public.room_polls for insert
  with check (
    created_by = auth.uid()
    and public.has_room_role(room_id, auth.uid(), array['host', 'co_host'])
  );

drop policy if exists "Host and co-host update room polls" on public.room_polls;
create policy "Host and co-host update room polls"
  on public.room_polls for update
  using (public.has_room_role(room_id, auth.uid(), array['host', 'co_host']))
  with check (public.has_room_role(room_id, auth.uid(), array['host', 'co_host']));

drop policy if exists "Participants view poll votes" on public.room_poll_votes;
create policy "Participants view poll votes"
  on public.room_poll_votes for select
  using (
    exists (
      select 1 from public.room_polls p
      where p.id = poll_id and public.is_room_participant(p.room_id, auth.uid())
    )
  );

drop policy if exists "Participants cast own vote" on public.room_poll_votes;
create policy "Participants cast own vote"
  on public.room_poll_votes for all
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.room_polls p
      where p.id = poll_id
        and p.is_open = true
        and public.is_room_participant(p.room_id, auth.uid())
    )
  );
