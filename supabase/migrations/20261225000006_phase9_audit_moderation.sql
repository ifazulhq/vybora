-- VYBORA Phase 9: Admin Roles, Immutable Moderation Audit Log & Report Triage RLS
-- Apply this migration in your Supabase SQL Editor AFTER Phases 2–8 migrations.

create table if not exists public.admin_users (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  role text not null default 'moderator' check (role in ('admin', 'moderator')),
  created_at timestamptz not null default now()
);

create table if not exists public.moderation_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null check (char_length(action) between 2 and 64),
  target_type text not null check (target_type in ('user', 'message', 'community', 'room', 'event', 'watchlist')),
  target_id text not null check (char_length(target_id) between 1 and 128),
  reason text not null default '' check (char_length(reason) <= 500),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_created on public.moderation_audit_logs (created_at desc);

alter table public.admin_users enable row level security;
alter table public.moderation_audit_logs enable row level security;

create or replace function public.is_platform_staff(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_users a
    where a.user_id = p_user_id
  );
$$;

-- Admin users: self or platform staff can read; mutations only via service role / SQL editor
drop policy if exists "Staff view admin roster" on public.admin_users;
create policy "Staff view admin roster"
  on public.admin_users for select
  using (user_id = auth.uid() or public.is_platform_staff(auth.uid()));

-- Audit logs: append-only by staff, readable only by staff (no update/delete policies)
drop policy if exists "Staff view audit logs" on public.moderation_audit_logs;
create policy "Staff view audit logs"
  on public.moderation_audit_logs for select
  using (public.is_platform_staff(auth.uid()));

drop policy if exists "Staff append audit logs" on public.moderation_audit_logs;
create policy "Staff append audit logs"
  on public.moderation_audit_logs for insert
  with check (actor_id = auth.uid() and public.is_platform_staff(auth.uid()));

-- Allow platform staff to view & update moderation reports
drop policy if exists "Staff view all reports" on public.reports;
create policy "Staff view all reports"
  on public.reports for select
  using (public.is_platform_staff(auth.uid()));

drop policy if exists "Staff update report status" on public.reports;
create policy "Staff update report status"
  on public.reports for update
  using (public.is_platform_staff(auth.uid()))
  with check (public.is_platform_staff(auth.uid()));
