-- VYBORA Feature Migration: Avatar Storage Bucket & Host Watch Room Delete
-- Apply this migration in your Supabase SQL Editor AFTER migrations 000001–000007.
--
-- What this adds:
-- 1. Public Supabase Storage bucket `avatars` (2 MB max, PNG/JPEG/WebP/GIF only)
--    with least-privilege RLS: anyone can view avatars; authenticated users can
--    upload, update, or delete ONLY inside their own folder `<auth.uid()>/...`.
-- 2. Host DELETE grant & RLS policy on `public.watch_rooms` so a room's host can
--    permanently delete their own watch room (child rows cascade cleanly).

-- ============================================================================
-- 1. AVATARS STORAGE BUCKET & OWNER-SCOPED RLS POLICIES
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  2097152,
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public read access for avatars" on storage.objects;
create policy "Public read access for avatars"
  on storage.objects for select
  using (bucket_id = 'avatars');

drop policy if exists "Users upload own avatar" on storage.objects;
create policy "Users upload own avatar"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users update own avatar" on storage.objects;
create policy "Users update own avatar"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users delete own avatar" on storage.objects;
create policy "Users delete own avatar"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ============================================================================
-- 2. HOST DELETE PERMISSION FOR WATCH ROOMS
-- ============================================================================

grant delete on table public.watch_rooms to authenticated;

drop policy if exists "Hosts delete own watch rooms" on public.watch_rooms;
create policy "Hosts delete own watch rooms"
  on public.watch_rooms for delete
  to authenticated
  using (auth.uid() = host_id);
