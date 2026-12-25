-- VYBORA Phase 4: Watch Rooms, Synchronized YouTube Playback, Invites & Room Chat
-- Apply this migration in your Supabase SQL Editor AFTER Phase 2 and Phase 3 migrations.

-- ============================================================================
-- 1. WATCH ROOMS, PARTICIPANTS, INVITES, PLAYBACK STATE & MESSAGES
-- ============================================================================

create table if not exists public.watch_rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9]{6,12}$'),
  title text not null check (char_length(title) between 2 and 80),
  description text not null default '' check (char_length(description) <= 400),
  category text not null default 'Watch Party' check (char_length(category) <= 32),
  visibility text not null default 'private' check (visibility in ('public', 'private', 'invite_only')),
  status text not null default 'active' check (status in ('active', 'ended')),
  is_locked boolean not null default false,
  capacity integer not null default 100 check (capacity between 2 and 100),
  host_id uuid not null references public.profiles (id) on delete cascade,
  community_id uuid references public.communities (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_watch_rooms_visibility_status on public.watch_rooms (visibility, status, created_at desc);

drop trigger if exists set_watch_rooms_updated_at on public.watch_rooms;
create trigger set_watch_rooms_updated_at
  before update on public.watch_rooms
  for each row execute function public.handle_updated_at();

create table if not exists public.room_participants (
  room_id uuid not null references public.watch_rooms (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null default 'viewer' check (role in ('host', 'co_host', 'viewer')),
  joined_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  primary key (room_id, user_id)
);

create index if not exists idx_room_participants_user on public.room_participants (user_id);

create table if not exists public.room_invites (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.watch_rooms (id) on delete cascade,
  token text not null unique check (char_length(token) between 12 and 64),
  created_by uuid not null references public.profiles (id) on delete cascade,
  max_uses integer check (max_uses is null or max_uses > 0),
  uses_count integer not null default 0,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.room_playback_state (
  room_id uuid primary key references public.watch_rooms (id) on delete cascade,
  provider text not null default 'youtube' check (provider in ('youtube')),
  youtube_video_id text check (youtube_video_id is null or youtube_video_id ~ '^[A-Za-z0-9_-]{11}$'),
  status text not null default 'idle' check (status in ('idle', 'playing', 'paused')),
  position_seconds double precision not null default 0 check (position_seconds >= 0),
  playback_rate double precision not null default 1 check (playback_rate between 0.25 and 2),
  version integer not null default 0,
  updated_by uuid references public.profiles (id) on delete set null,
  updated_at timestamptz not null default now()
);

create table if not exists public.room_messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.watch_rooms (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);

create index if not exists idx_room_messages_room_created on public.room_messages (room_id, created_at desc);

-- ============================================================================
-- 2. SECURITY DEFINER HELPERS & ATOMIC ADMISSION
-- ============================================================================

create or replace function public.is_room_participant(p_room_id uuid, p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.room_participants rp
    where rp.room_id = p_room_id and rp.user_id = p_user_id
  );
$$;

create or replace function public.has_room_role(p_room_id uuid, p_user_id uuid, p_roles text[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.room_participants rp
    where rp.room_id = p_room_id
      and rp.user_id = p_user_id
      and rp.role = any(p_roles)
  );
$$;

-- Atomic room admission enforcing lifecycle, lock, capacity, and invite token
create or replace function public.join_watch_room(
  p_room_id uuid,
  p_invite_token text default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_room public.watch_rooms%rowtype;
  v_count integer;
  v_invite public.room_invites%rowtype;
begin
  if v_user_id is null then
    return 'unauthenticated';
  end if;

  -- Lock the room row to prevent capacity race conditions
  select * into v_room
  from public.watch_rooms
  where id = p_room_id
  for update;

  if not found then
    return 'not_found';
  end if;

  if v_room.status <> 'active' then
    return 'ended';
  end if;

  -- Already a participant? Just update last_seen_at
  if exists (
    select 1 from public.room_participants
    where room_id = p_room_id and user_id = v_user_id
  ) then
    update public.room_participants
    set last_seen_at = now()
    where room_id = p_room_id and user_id = v_user_id;
    return 'joined';
  end if;

  -- Host can always re-enter
  if v_room.host_id = v_user_id then
    insert into public.room_participants (room_id, user_id, role)
    values (p_room_id, v_user_id, 'host')
    on conflict (room_id, user_id) do nothing;
    return 'joined';
  end if;

  if v_room.is_locked then
    return 'locked';
  end if;

  -- Enforce visibility for private / invite_only rooms
  if v_room.visibility <> 'public' then
    if p_invite_token is null or p_invite_token = '' then
      return 'invite_required';
    end if;

    select * into v_invite
    from public.room_invites
    where room_id = p_room_id and token = p_invite_token
    for update;

    if not found then
      return 'invalid_invite';
    end if;

    if v_invite.expires_at is not null and v_invite.expires_at < now() then
      return 'invite_expired';
    end if;

    if v_invite.max_uses is not null and v_invite.uses_count >= v_invite.max_uses then
      return 'invite_exhausted';
    end if;
  end if;

  -- Check atomic capacity
  select count(*) into v_count
  from public.room_participants
  where room_id = p_room_id;

  if v_count >= v_room.capacity then
    return 'full';
  end if;

  insert into public.room_participants (room_id, user_id, role)
  values (p_room_id, v_user_id, 'viewer');

  if v_invite.id is not null then
    update public.room_invites
    set uses_count = uses_count + 1
    where id = v_invite.id;
  end if;

  return 'joined';
end;
$$;

-- ============================================================================
-- 3. ROW LEVEL SECURITY POLICIES
-- ============================================================================

alter table public.watch_rooms enable row level security;
alter table public.room_participants enable row level security;
alter table public.room_invites enable row level security;
alter table public.room_playback_state enable row level security;
alter table public.room_messages enable row level security;

-- Watch rooms (private room metadata never leaks to non-participants)
drop policy if exists "View public or joined watch rooms" on public.watch_rooms;
create policy "View public or joined watch rooms"
  on public.watch_rooms for select
  using (
    visibility = 'public'
    or host_id = auth.uid()
    or public.is_room_participant(id, auth.uid())
  );

drop policy if exists "Authenticated users create watch rooms" on public.watch_rooms;
create policy "Authenticated users create watch rooms"
  on public.watch_rooms for insert
  with check (auth.uid() = host_id);

drop policy if exists "Host and co-host update watch rooms" on public.watch_rooms;
create policy "Host and co-host update watch rooms"
  on public.watch_rooms for update
  using (host_id = auth.uid() or public.has_room_role(id, auth.uid(), array['host', 'co_host']))
  with check (host_id = auth.uid() or public.has_room_role(id, auth.uid(), array['host', 'co_host']));

-- Room participants
drop policy if exists "Participants view room roster" on public.room_participants;
create policy "Participants view room roster"
  on public.room_participants for select
  using (
    user_id = auth.uid()
    or public.is_room_participant(room_id, auth.uid())
    or exists (
      select 1 from public.watch_rooms r
      where r.id = room_id and (r.visibility = 'public' or r.host_id = auth.uid())
    )
  );

drop policy if exists "Host bootstraps own participant row" on public.room_participants;
create policy "Host bootstraps own participant row"
  on public.room_participants for insert
  with check (
    user_id = auth.uid()
    and role = 'host'
    and exists (
      select 1 from public.watch_rooms r
      where r.id = room_id and r.host_id = auth.uid()
    )
  );

drop policy if exists "Host manages participant roles" on public.room_participants;
create policy "Host manages participant roles"
  on public.room_participants for update
  using (public.has_room_role(room_id, auth.uid(), array['host']))
  with check (public.has_room_role(room_id, auth.uid(), array['host']));

drop policy if exists "Users leave or host/co-host kicks" on public.room_participants;
create policy "Users leave or host/co-host kicks"
  on public.room_participants for delete
  using (
    user_id = auth.uid()
    or public.has_room_role(room_id, auth.uid(), array['host', 'co_host'])
  );

-- Room invites (host & co-host only)
drop policy if exists "Staff manage room invites" on public.room_invites;
create policy "Staff manage room invites"
  on public.room_invites for all
  using (public.has_room_role(room_id, auth.uid(), array['host', 'co_host']))
  with check (public.has_room_role(room_id, auth.uid(), array['host', 'co_host']));

-- Playback state (readable by participants, writable by host/co-host)
drop policy if exists "Participants view playback state" on public.room_playback_state;
create policy "Participants view playback state"
  on public.room_playback_state for select
  using (public.is_room_participant(room_id, auth.uid()));

drop policy if exists "Host initializes playback state" on public.room_playback_state;
create policy "Host initializes playback state"
  on public.room_playback_state for insert
  with check (
    exists (
      select 1 from public.watch_rooms r
      where r.id = room_id and r.host_id = auth.uid()
    )
  );

drop policy if exists "Host and co-host control playback" on public.room_playback_state;
create policy "Host and co-host control playback"
  on public.room_playback_state for update
  using (public.has_room_role(room_id, auth.uid(), array['host', 'co_host']))
  with check (public.has_room_role(room_id, auth.uid(), array['host', 'co_host']));

-- Room chat messages
drop policy if exists "Participants view room messages" on public.room_messages;
create policy "Participants view room messages"
  on public.room_messages for select
  using (public.is_room_participant(room_id, auth.uid()));

drop policy if exists "Participants post room messages" on public.room_messages;
create policy "Participants post room messages"
  on public.room_messages for insert
  with check (
    auth.uid() = sender_id
    and public.is_room_participant(room_id, auth.uid())
  );

-- Enable Realtime for synchronized playback, roster & room chat
do $$
begin
  alter publication supabase_realtime add table public.room_playback_state;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.room_participants;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.room_messages;
exception when duplicate_object then null;
end $$;
