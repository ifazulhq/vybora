-- VYBORA Fix: Schema & Table Grants for Authenticated Role (SQLSTATE 42501)
-- Apply this migration in your Supabase SQL Editor AFTER migrations 000001–000006.
--
-- Why this is needed:
-- PostgreSQL enforces BOTH (1) role/table GRANT privileges AND (2) Row Level Security (RLS) policies.
-- Migrations 000001–000006 enabled RLS and created policies on every table, but did not issue
-- explicit GRANT statements to the `authenticated` role. On Supabase projects with tightened
-- default privileges, Postgres rejects queries with "permission denied for table ..." (42501)
-- before RLS policies are even evaluated.
--
-- All grants below are least-privilege for `authenticated` ONLY and remain strictly protected
-- by Row Level Security policies. No write privileges are granted to `anon`.

-- Schema usage (never CREATE)
grant usage on schema public to authenticated;

-- Phase 2: Profiles & user preferences
grant select, insert, update on table public.profiles to authenticated;
grant select, insert, update on table public.user_preferences to authenticated;

-- Phase 3: Social, communities, messaging, notifications & reports
grant select, insert, update on table public.friend_requests to authenticated;
grant select, insert, delete on table public.friendships to authenticated;
grant select, insert, update, delete on table public.blocks to authenticated;
grant select, insert, update on table public.communities to authenticated;
grant select, insert, update, delete on table public.community_memberships to authenticated;
grant select, insert on table public.community_channels to authenticated;
grant select, insert, update on table public.conversations to authenticated;
grant select, insert, update on table public.conversation_participants to authenticated;
grant select, insert, update on table public.messages to authenticated;
grant select, insert, delete on table public.message_reactions to authenticated;
grant select, insert, update on table public.notifications to authenticated;
-- Staff report triage UPDATE is still restricted by RLS to is_platform_staff(auth.uid())
grant select, insert, update on table public.reports to authenticated;

-- Phase 4: Watch rooms, participants, invites, playback state & room chat
grant select, insert, update on table public.watch_rooms to authenticated;
grant select, insert, update, delete on table public.room_participants to authenticated;
grant select, insert, update, delete on table public.room_invites to authenticated;
grant select, insert, update on table public.room_playback_state to authenticated;
grant select, insert on table public.room_messages to authenticated;

-- Phase 7: Events & RSVPs
grant select, insert, update, delete on table public.events to authenticated;
grant select, insert, update, delete on table public.event_rsvps to authenticated;

-- Phase 8: Watchlists & watch-room polls
grant select, insert, update, delete on table public.watchlists to authenticated;
grant select, insert, update, delete on table public.watchlist_items to authenticated;
grant select, insert, update on table public.room_polls to authenticated;
grant select, insert, update, delete on table public.room_poll_votes to authenticated;

-- Phase 9: Admin roster (read-only for authenticated) & append-only audit log
grant select on table public.admin_users to authenticated;
grant select, insert on table public.moderation_audit_logs to authenticated;

-- Sequences (future-safe for any serial/identity sequences in public)
grant usage, select on all sequences in schema public to authenticated;

-- Execute privileges on RLS helper & RPC functions
grant execute on function public.is_blocked(uuid, uuid) to authenticated;
grant execute on function public.is_community_member(uuid, uuid) to authenticated;
grant execute on function public.has_community_role(uuid, uuid, text[]) to authenticated;
grant execute on function public.is_conversation_participant(uuid, uuid) to authenticated;
grant execute on function public.can_access_channel(uuid, uuid) to authenticated;
grant execute on function public.is_room_participant(uuid, uuid) to authenticated;
grant execute on function public.has_room_role(uuid, uuid, text[]) to authenticated;
grant execute on function public.join_watch_room(uuid, text) to authenticated;
grant execute on function public.is_platform_staff(uuid) to authenticated;

-- Idempotent backfill: ensure any auth.users row created before trigger installation
-- has matching rows in public.profiles and public.user_preferences (required by FKs).
insert into public.profiles (id, display_name)
select
  u.id,
  left(
    coalesce(
      u.raw_user_meta_data ->> 'display_name',
      u.raw_user_meta_data ->> 'full_name',
      split_part(coalesce(u.email, ''), '@', 1),
      'Explorer'
    ),
    50
  )
from auth.users u
on conflict (id) do nothing;

insert into public.user_preferences (user_id)
select u.id
from auth.users u
on conflict (user_id) do nothing;
