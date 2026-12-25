-- VYBORA Phase 3: Friends, Blocks, Communities, Channels, Messaging, Notifications & Reports
-- Apply this migration in your Supabase SQL Editor AFTER 20261225000001_phase2_profiles.sql.

-- ============================================================================
-- 1. FRIENDS, REQUESTS & BLOCKS
-- ============================================================================

create table if not exists public.friend_requests (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles (id) on delete cascade,
  receiver_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (sender_id <> receiver_id)
);

-- Prevent duplicate pending requests between the same unordered pair
create unique index if not exists idx_friend_requests_unique_pending
  on public.friend_requests (least(sender_id, receiver_id), greatest(sender_id, receiver_id))
  where status = 'pending';

create index if not exists idx_friend_requests_receiver on public.friend_requests (receiver_id, status);
create index if not exists idx_friend_requests_sender on public.friend_requests (sender_id, status);

drop trigger if exists set_friend_requests_updated_at on public.friend_requests;
create trigger set_friend_requests_updated_at
  before update on public.friend_requests
  for each row execute function public.handle_updated_at();

create table if not exists public.friendships (
  user_a_id uuid not null references public.profiles (id) on delete cascade,
  user_b_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_a_id, user_b_id),
  check (user_a_id < user_b_id)
);

create index if not exists idx_friendships_user_b on public.friendships (user_b_id);

create table if not exists public.blocks (
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create index if not exists idx_blocks_blocked on public.blocks (blocked_id);

-- ============================================================================
-- 2. COMMUNITIES, MEMBERSHIPS & CHANNELS
-- ============================================================================

create table if not exists public.communities (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,40}$'),
  name text not null check (char_length(name) between 2 and 60),
  description text not null default '' check (char_length(description) <= 400),
  rules text not null default '' check (char_length(rules) <= 1000),
  visibility text not null default 'public' check (visibility in ('public', 'private', 'invite_only')),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists set_communities_updated_at on public.communities;
create trigger set_communities_updated_at
  before update on public.communities
  for each row execute function public.handle_updated_at();

create table if not exists public.community_memberships (
  community_id uuid not null references public.communities (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'admin', 'moderator', 'member')),
  joined_at timestamptz not null default now(),
  primary key (community_id, user_id)
);

create index if not exists idx_community_memberships_user on public.community_memberships (user_id);

create table if not exists public.community_channels (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.communities (id) on delete cascade,
  name text not null check (name ~ '^[a-z0-9-]{2,32}$'),
  type text not null default 'text' check (type in ('text', 'voice', 'watch')),
  description text not null default '' check (char_length(description) <= 200),
  position integer not null default 0,
  created_at timestamptz not null default now(),
  unique (community_id, name)
);

create index if not exists idx_community_channels_comm on public.community_channels (community_id, position);

-- ============================================================================
-- 3. CONVERSATIONS, MESSAGES & REACTIONS
-- ============================================================================

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'dm' check (kind in ('dm', 'group')),
  title text not null default '' check (char_length(title) <= 60),
  created_by uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists set_conversations_updated_at on public.conversations;
create trigger set_conversations_updated_at
  before update on public.conversations
  for each row execute function public.handle_updated_at();

create table if not exists public.conversation_participants (
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  last_read_at timestamptz,
  joined_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);

create index if not exists idx_conv_participants_user on public.conversation_participants (user_id);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  channel_id uuid references public.community_channels (id) on delete cascade,
  conversation_id uuid references public.conversations (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  reply_to_id uuid references public.messages (id) on delete set null,
  edited_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  check (num_nonnulls(channel_id, conversation_id) = 1)
);

create index if not exists idx_messages_channel_created on public.messages (channel_id, created_at desc) where channel_id is not null;
create index if not exists idx_messages_conv_created on public.messages (conversation_id, created_at desc) where conversation_id is not null;

create table if not exists public.message_reactions (
  message_id uuid not null references public.messages (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  emoji text not null check (char_length(emoji) between 1 and 16),
  created_at timestamptz not null default now(),
  primary key (message_id, user_id, emoji)
);

-- ============================================================================
-- 4. NOTIFICATIONS & MODERATION REPORTS
-- ============================================================================

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type text not null check (type in ('friend_request', 'friend_accepted', 'message', 'community_invite', 'system')),
  title text not null check (char_length(title) <= 100),
  body text not null default '' check (char_length(body) <= 280),
  href text check (href is null or (href like '/%' and href not like '//%')),
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user_created on public.notifications (user_id, created_at desc);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  target_type text not null check (target_type in ('user', 'message', 'community', 'room')),
  target_id text not null check (char_length(target_id) between 1 and 128),
  reason text not null check (reason in ('spam', 'harassment', 'unsafe_content', 'impersonation', 'other')),
  details text not null default '' check (char_length(details) <= 1000),
  status text not null default 'open' check (status in ('open', 'reviewed', 'dismissed')),
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 5. SECURITY DEFINER HELPERS FOR RLS
-- ============================================================================

create or replace function public.is_blocked(u1 uuid, u2 uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.blocks b
    where (b.blocker_id = u1 and b.blocked_id = u2)
       or (b.blocker_id = u2 and b.blocked_id = u1)
  );
$$;

create or replace function public.is_community_member(p_community_id uuid, p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.community_memberships m
    where m.community_id = p_community_id and m.user_id = p_user_id
  );
$$;

create or replace function public.has_community_role(p_community_id uuid, p_user_id uuid, p_roles text[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.community_memberships m
    where m.community_id = p_community_id
      and m.user_id = p_user_id
      and m.role = any(p_roles)
  );
$$;

create or replace function public.is_conversation_participant(p_conversation_id uuid, p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.conversation_participants cp
    where cp.conversation_id = p_conversation_id and cp.user_id = p_user_id
  );
$$;

create or replace function public.can_access_channel(p_channel_id uuid, p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.community_channels c
    join public.community_memberships m on m.community_id = c.community_id
    where c.id = p_channel_id and m.user_id = p_user_id
  );
$$;

-- ============================================================================
-- 6. ROW LEVEL SECURITY POLICIES
-- ============================================================================

alter table public.friend_requests enable row level security;
alter table public.friendships enable row level security;
alter table public.blocks enable row level security;
alter table public.communities enable row level security;
alter table public.community_memberships enable row level security;
alter table public.community_channels enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_participants enable row level security;
alter table public.messages enable row level security;
alter table public.message_reactions enable row level security;
alter table public.notifications enable row level security;
alter table public.reports enable row level security;

-- Friend requests
drop policy if exists "Users view own friend requests" on public.friend_requests;
create policy "Users view own friend requests"
  on public.friend_requests for select
  using (auth.uid() = sender_id or auth.uid() = receiver_id);

drop policy if exists "Users send friend requests if not blocked" on public.friend_requests;
create policy "Users send friend requests if not blocked"
  on public.friend_requests for insert
  with check (
    auth.uid() = sender_id
    and sender_id <> receiver_id
    and not public.is_blocked(sender_id, receiver_id)
  );

drop policy if exists "Participants update own friend requests" on public.friend_requests;
create policy "Participants update own friend requests"
  on public.friend_requests for update
  using (auth.uid() = sender_id or auth.uid() = receiver_id)
  with check (auth.uid() = sender_id or auth.uid() = receiver_id);

-- Friendships
drop policy if exists "Users view own friendships" on public.friendships;
create policy "Users view own friendships"
  on public.friendships for select
  using (auth.uid() = user_a_id or auth.uid() = user_b_id);

drop policy if exists "Users create own friendships" on public.friendships;
create policy "Users create own friendships"
  on public.friendships for insert
  with check (
    (auth.uid() = user_a_id or auth.uid() = user_b_id)
    and not public.is_blocked(user_a_id, user_b_id)
  );

drop policy if exists "Users delete own friendships" on public.friendships;
create policy "Users delete own friendships"
  on public.friendships for delete
  using (auth.uid() = user_a_id or auth.uid() = user_b_id);

-- Blocks
drop policy if exists "Users manage own blocks" on public.blocks;
create policy "Users manage own blocks"
  on public.blocks for all
  using (auth.uid() = blocker_id)
  with check (auth.uid() = blocker_id);

-- Communities
drop policy if exists "View public or joined communities" on public.communities;
create policy "View public or joined communities"
  on public.communities for select
  using (visibility = 'public' or public.is_community_member(id, auth.uid()) or owner_id = auth.uid());

drop policy if exists "Authenticated users create communities" on public.communities;
create policy "Authenticated users create communities"
  on public.communities for insert
  with check (auth.uid() = owner_id);

drop policy if exists "Owners and admins update communities" on public.communities;
create policy "Owners and admins update communities"
  on public.communities for update
  using (public.has_community_role(id, auth.uid(), array['owner', 'admin']))
  with check (public.has_community_role(id, auth.uid(), array['owner', 'admin']));

-- Community memberships
drop policy if exists "Members view community roster" on public.community_memberships;
create policy "Members view community roster"
  on public.community_memberships for select
  using (
    user_id = auth.uid()
    or public.is_community_member(community_id, auth.uid())
    or exists (
      select 1 from public.communities c
      where c.id = community_id and (c.visibility = 'public' or c.owner_id = auth.uid())
    )
  );

drop policy if exists "Users join public communities or owners bootstrap" on public.community_memberships;
create policy "Users join public communities or owners bootstrap"
  on public.community_memberships for insert
  with check (
    (
      user_id = auth.uid()
      and role = 'member'
      and exists (
        select 1 from public.communities c
        where c.id = community_id and c.visibility = 'public'
      )
    )
    or (
      user_id = auth.uid()
      and role = 'owner'
      and exists (
        select 1 from public.communities c
        where c.id = community_id and c.owner_id = auth.uid()
      )
    )
    or public.has_community_role(community_id, auth.uid(), array['owner', 'admin'])
  );

drop policy if exists "Owners and admins update roles" on public.community_memberships;
create policy "Owners and admins update roles"
  on public.community_memberships for update
  using (public.has_community_role(community_id, auth.uid(), array['owner', 'admin']))
  with check (public.has_community_role(community_id, auth.uid(), array['owner', 'admin']));

drop policy if exists "Users leave or admins remove members" on public.community_memberships;
create policy "Users leave or admins remove members"
  on public.community_memberships for delete
  using (
    user_id = auth.uid()
    or public.has_community_role(community_id, auth.uid(), array['owner', 'admin', 'moderator'])
  );

-- Community channels
drop policy if exists "Members view community channels" on public.community_channels;
create policy "Members view community channels"
  on public.community_channels for select
  using (public.is_community_member(community_id, auth.uid()));

drop policy if exists "Staff create channels" on public.community_channels;
create policy "Staff create channels"
  on public.community_channels for insert
  with check (
    public.has_community_role(community_id, auth.uid(), array['owner', 'admin', 'moderator'])
    or exists (
      select 1 from public.communities c
      where c.id = community_id and c.owner_id = auth.uid()
    )
  );

-- Conversations & participants
drop policy if exists "Participants view conversations" on public.conversations;
create policy "Participants view conversations"
  on public.conversations for select
  using (created_by = auth.uid() or public.is_conversation_participant(id, auth.uid()));

drop policy if exists "Authenticated users create conversations" on public.conversations;
create policy "Authenticated users create conversations"
  on public.conversations for insert
  with check (auth.uid() = created_by);

drop policy if exists "Participants view roster" on public.conversation_participants;
create policy "Participants view roster"
  on public.conversation_participants for select
  using (user_id = auth.uid() or public.is_conversation_participant(conversation_id, auth.uid()));

drop policy if exists "Creator adds initial participants" on public.conversation_participants;
create policy "Creator adds initial participants"
  on public.conversation_participants for insert
  with check (
    user_id = auth.uid()
    or exists (
      select 1 from public.conversations c
      where c.id = conversation_id and c.created_by = auth.uid()
    )
  );

drop policy if exists "Participants update own read marker" on public.conversation_participants;
create policy "Participants update own read marker"
  on public.conversation_participants for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Messages
drop policy if exists "Members read accessible messages" on public.messages;
create policy "Members read accessible messages"
  on public.messages for select
  using (
    (channel_id is not null and public.can_access_channel(channel_id, auth.uid()))
    or (conversation_id is not null and public.is_conversation_participant(conversation_id, auth.uid()))
  );

drop policy if exists "Members post messages" on public.messages;
create policy "Members post messages"
  on public.messages for insert
  with check (
    auth.uid() = sender_id
    and (
      (channel_id is not null and public.can_access_channel(channel_id, auth.uid()))
      or (conversation_id is not null and public.is_conversation_participant(conversation_id, auth.uid()))
    )
  );

drop policy if exists "Senders edit or soft-delete own messages" on public.messages;
create policy "Senders edit or soft-delete own messages"
  on public.messages for update
  using (auth.uid() = sender_id)
  with check (auth.uid() = sender_id);

-- Reactions
drop policy if exists "Members view reactions" on public.message_reactions;
create policy "Members view reactions"
  on public.message_reactions for select
  using (
    exists (
      select 1 from public.messages m
      where m.id = message_id
        and (
          (m.channel_id is not null and public.can_access_channel(m.channel_id, auth.uid()))
          or (m.conversation_id is not null and public.is_conversation_participant(m.conversation_id, auth.uid()))
        )
    )
  );

drop policy if exists "Users toggle own reactions" on public.message_reactions;
create policy "Users toggle own reactions"
  on public.message_reactions for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users remove own reactions" on public.message_reactions;
create policy "Users remove own reactions"
  on public.message_reactions for delete
  using (auth.uid() = user_id);

-- Notifications (owner only for read/update; server inserts for recipients)
drop policy if exists "Users view own notifications" on public.notifications;
create policy "Users view own notifications"
  on public.notifications for select
  using (auth.uid() = user_id);

drop policy if exists "Users mark own notifications read" on public.notifications;
create policy "Users mark own notifications read"
  on public.notifications for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Authenticated users create notifications" on public.notifications;
create policy "Authenticated users create notifications"
  on public.notifications for insert
  with check (auth.uid() is not null);

-- Reports (submit only; do not expose reporters to reported users)
drop policy if exists "Users submit reports" on public.reports;
create policy "Users submit reports"
  on public.reports for insert
  with check (auth.uid() = reporter_id);

drop policy if exists "Users view own submitted reports" on public.reports;
create policy "Users view own submitted reports"
  on public.reports for select
  using (auth.uid() = reporter_id);

-- Enable Realtime for live messaging, notifications & friend requests
do $$
begin
  alter publication supabase_realtime add table public.messages;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.notifications;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.friend_requests;
exception when duplicate_object then null;
end $$;
