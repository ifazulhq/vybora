# Changelog

All notable changes to VYBORA will be documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project uses Conventional Commits.

## [Unreleased]

### Isometric Voxel Redesign & Typography Upgrade
- Switched authentication to **Google OAuth only**: redesigned `/login` and `/signup` into crisp Google-only voxel auth cards (`Continue with Google` / `Sign up with Google` with `prompt: "select_account"` and pending redirect spinner), removed email/password Server Actions from `src/features/auth/actions.ts`, and redirected `/forgot-password` and `/reset-password` to `/login`.
- Added **Profile Pictures & Voxel Avatar Catalog**: 12 original Neon Nexus pixel/voxel SVGs in `public/avatars/` (`src/config/avatars.ts`), gallery photo upload with client-side 512×512 square crop & WebP compression (strips EXIF metadata) + server-side magic-byte/MIME/size validation (`uploadAvatarAction`, `avatar-policy.ts`), `AvatarPicker` in `/settings`, and reusable `UserAvatar` across `PlatformShell`, `/dashboard`, and `/friends`. Raised `experimental.serverActions.bodySizeLimit` to `3mb` in `next.config.ts`.
- Added **Host Watch Room Deletion**: `deleteWatchRoomAction` (UUID + explicit host check) and inline two-step confirm `DeleteRoomButton` on `/rooms` host cards and inside `/rooms/[id]` header controls (distinct from `End room`).
- Added SQL migration `supabase/migrations/20261226000008_avatars_and_room_delete.sql` creating the public `avatars` Storage bucket (2 MB, PNG/JPEG/WebP/GIF, owner-scoped RLS) and host `DELETE` grant & RLS policy on `public.watch_rooms`. Expanded unit tests in `tests/core.test.ts`.
- Added idempotent SQL migration `supabase/migrations/20261225000007_fix_table_grants.sql` granting least-privilege schema/table/sequence/function privileges to the `authenticated` role (fixing PostgreSQL `42501: permission denied for table profiles` and `watch_rooms` on Supabase projects without default `GRANT`s) plus an idempotent `profiles`/`user_preferences` backfill for users who signed up before trigger installation.
- Upgraded optional audio into a persistent global `AmbientSoundProvider` + tactile `SoundToggleButton` (with animated equalizer bars, glowing corner pixels, volume slider, and amber `Auto-Muted` indicator) across the landing Entry HUD, left HUD rail, mobile menus, and `PlatformShell` sidebar.
- Replaced the static ambient drone with an original procedural voxel soundtrack (soft felt-piano/kalimba chord progressions + damped echo delay) plus crisp ascending pentatonic chime SFX on turn-on and gentle descending pop on turn-off (zero copyrighted audio assets).
- Added automatic video-audio muting (`src/lib/ambient-music-policy.ts`): background music instantly silences (including echo tails) whenever YouTube plays unmuted with volume > 0, an official Vimeo/Twitch embed is loaded, remote screen-share audio arrives, a live voice/video lounge connects, or any native `<audio>`/`<video>` with a live audio track plays; resumes smoothly once video audio stops (only if Sound is still turned ON). Added unit tests in `tests/core.test.ts`.
- Added a dedicated animated 3D sidebar backdrop (`SidebarVoxelBackdrop` + `SidebarVoxelScene`) with rising neon voxel blocks, tilting perspective depth wire-grid, pixel-tile texture, and deep indigo-obsidian gradient so the sidebar visually stands apart from the dot-matrix page background (cached WebGL probe, error boundary, and reduced-motion support).
- Switched `VoxelRouteTransition` to instant click-triggered state (`transitionKey`) in `PlatformShell` so the diagonal voxel shutter wave (`8×4`, ~180ms total), active slot spring slide, and destination badge flash fire immediately on click with zero perceived lag; tightened sidebar spacing so all 10 nav items fit cleanly without scrolling.
- Unified button typography site-wide to **`Oxanium`** (`--font-mono`) via `@layer base` rules on `button`, `[role="button"]`, submit/button inputs, and `select` in `globals.css`, plus `font-mono font-semibold tracking-wide` in `Button.tsx` (`<Button>` and `<ButtonLink>`).
- Redesigned `PlatformShell` sidebar into a creative voxel portal rail grouped by `Portal`, `Theater`, `Crew`, and `System`, with an animated vertical neon conduit seam, per-route voxel accent colors, sliding `layoutId` bevelled active slot, and framed voxel user dock.
- Added `VoxelRouteTransition` — a snappy diagonal voxel block-shutter wave + destination flash badge + stepped page entrance on every sidebar route change (respects `prefers-reduced-motion`).
- Built `VoxelTiltCard` (3D spring hover tilt, upward float lift, cursor-tracking neon radial glow, and glowing voxel corner pixels) and applied it to every card on `/dashboard`.
- Enforced airtight auth gating: added explicit server-side `auth.getUser()` check to `deleteWatchlistItemAction` (all mutations now explicitly verify auth before DB calls), cleaned proxy redirect URLs with `?reason=auth_required&next=...`, surfaced a clear sign-in-required notice on `/login`, and gated **Go to Dashboard** CTAs on the landing page behind server-verified `isAuthenticated` (signed-out visitors see **Sign up to Enter** / **Sign in** instead).
- Upgraded `/dashboard` and `PlatformShell` with the dot-matrix voxel aesthetic, translucent `voxel-glass` cards, animated `VoxelPulseBanner` neon skyline equalizer, and 1-click Quick Launch portal grid.
- Made the top-left **VYBORA** logo in `PlatformShell` navigate directly to the live features view (`/?entered=true#statement`, bypassing the entry splash via server `searchParams`).
- Added prominent **Go to Dashboard** buttons across the Entry screen, left HUD rail, `01 Statement` hero, mobile drawer, closing CTA, and footer.
- Removed every user-visible `"Phase X"` / `"Build Roadmap"` / `"Next platform milestones"` sentence across `src/` and replaced with live Neon Nexus capability badges & animated `VoxelPulseBanner`.
- Fixed WebGL context leak inside `NeonNexusViewport` and `VirtualCinemaBackdrop` (cached single probe + `WEBGL_lose_context` cleanup) so the live 3D canvas renders reliably instead of falling back to static SVG.
- Upgraded `NeonNexusScene` into a **living animated 3D isometric voxel world**: rippling/extruding hero V-portal monument, 1,444-tile instanced dot-matrix floor, flowing cyan voxel river with shimmering ripples/bridges/ducks, animated fountain with jumping droplets, driving voxel shuttle bus, 4-car express train, 3 walking voxel explorers, cruising airship + drifting clouds, broadcast tower with pulsing wave rings, swaying trees, and 42 floating pixel cubes.
- Made the Entry splash HUD transparent directly over the live 3D voxel emblem (hovering `Enter →` extrudes the emblem in real time; clicking dives the camera into the isometric world).
- Replaced heavy dark backdrop overlay with translucent `voxel-glass` content cards, added Framer Motion `layoutId` tab/filter indicators, fixed tilted-card overflow clipping, and added CSS animations to `NeonNexusFallback` (calm when reduced motion is enabled).
- Replaced `JetBrains Mono` globally with **`Oxanium`** (SIL OFL futuristic geometric UI/metadata font) and upgraded display headers to **`Pixelify Sans`** (SIL OFL voxel-inspired font) while keeping **`Inter`** for body text and forms (respecting licensing — no proprietary `Mojangles` / `Minecraft Ten`).
- Rebuilt `src/app/globals.css` with a deep dot-matrix floor (`.dot-matrix-bg`), isometric 3D ↔ Flat card perspective classes, and crisp voxel-framed accents.
- Redesigned `NeonNexusScene` and `NeonNexusFallback` into an original **isometric voxel diorama world** featuring a framed V-portal monument, plaza fountain, community houses, broadcast tower, voxel trees, floating vivid accent cubes, and a smooth **Isometric ↔ Flat** camera rig.
- Rebuilt `LandingExperience` with a dramatic opening **Entry** splash screen, fixed left **HUD rail** (active-section tracking, **View: Isometric ↔ Flat** toggle, **Sound On/Off** toggle, **Motion: Full/Low** toggle), and tilt-reactive voxel feature cards.
- Removed superseded `MarketingHeader.tsx`.

### Phase 10 — Optional Expansion (Virtual Cinema, Mobile Strategy & Official Embeds)
- **Additional official media providers:** Added `src/features/watch-rooms/media-providers.ts` and `OfficialEmbedPlayer` supporting official **Vimeo** and **Twitch** (channel & VOD) embeds alongside YouTube (no downloading, proxying, or DRM circumvention). Extended CSP `frame-src` in `next.config.ts`.
- **Virtual cinema:** Built opt-in, lazy-loaded 3D **Neon Nexus** theater seating (`VirtualCinemaScene` / `VirtualCinemaBackdrop`) with WebGL fallback and reduced-motion support (`VirtualCinemaFallback`), toggled directly inside `WatchRoomClient`.
- **Mobile app strategy:** Added native Next.js PWA manifest (`src/app/manifest.ts`), SVG app icon (`src/app/icon.svg`), `/offline` recovery page, and React Native / Expo roadmap (`docs/mobile-app-strategy.md`).
- Expanded unit tests (`tests/core.test.ts`) to cover Vimeo, Twitch, reserved route, and unsafe URL parsing.

### Live Verification & Polish
- Verified live `/api/health` (`supabaseConfigured: true`, `livekitConfigured: true`), `/api/livekit/status`, fail-closed `401` on unauthenticated `POST /api/livekit/token`, security headers, public `200` routes, and protected `307` redirects.
- Expanded `src/lib/supabase/proxy.ts` `PROTECTED_PREFIXES` to cover all 10 platform routes and preserve query strings (e.g., private room `?invite=...`) across login redirects.
- Updated CSP in `next.config.ts` to include `https://s.ytimg.com` (`script-src`) and `worker-src 'self' blob:` for official YouTube player and WebRTC media workers.
- Added branded Neon Nexus `src/app/not-found.tsx` and `src/app/error.tsx` boundaries.
- Wired interactive `RoomPollsPanel` into `WatchRoomClient` (create polls, single vote per user, percentage bars, close poll) completing Phase 8 end-to-end.
- Added built-in Node unit tests (`tests/core.test.ts`, `pnpm test`) covering YouTube URL parsing, open-redirect sanitization, canonical friendship pairs, and rate limiting.

### Phase 9 — Admin, Security & Production Hardening
- Merged `feat/gamification-extras` (Phase 8) into `main` (`f8a05d0`).
- Added HTTP security headers and scoped Content-Security-Policy in `next.config.ts` (allowing official YouTube IFrame API, Supabase, and LiveKit Cloud).
- Added SQL migration `supabase/migrations/20261225000006_phase9_audit_moderation.sql` with `admin_users`, immutable append-only `moderation_audit_logs`, and staff report-triage RLS policies.
- Added safe `GET /api/health` endpoint reporting configuration state without secrets.
- Added `docs/security-and-operations.md` covering secret rotation, rollback, and pre-launch hardening checklist.

### Phase 8 — Collaborative Watchlists & Room Polls
- Merged Phases 6–7 (`feat/discovery-events`) into `main` (`076eb70`).
- Added SQL migration `supabase/migrations/20261225000005_phase8_watchlists_polls.sql` with `watchlists`, `watchlist_items`, `room_polls`, `room_poll_votes`, and strict RLS policies.
- Added `src/features/watchlists/` and `src/features/polls/` schemas & server actions.
- Built `/watchlists` page for managing private/public YouTube watchlists and linked **Watchlists** in `PlatformShell`.

### Phase 7 — Discovery, Events & LiveKit Free-Tier Setup
- Added `GET /api/livekit/status` (never exposes keys or secrets) and updated `docs/realtime-load-testing.md` with LiveKit Cloud Build free-tier boundaries and performed-vs-pending test matrix.
- Added SQL migration `supabase/migrations/20261225000004_phase7_events.sql` with `events` and `event_rsvps` tables and strict RLS policies.
- Added `src/features/events/` schemas & server actions (create, RSVP toggle, delete).
- Built `/discover` (public-only room & community discovery with search, type filter, and pagination) and `/events` (scheduled events & RSVP).
- Activated **Discover** and **Events** in `PlatformShell` — all primary sidebar navigation routes are now live.

### Phase 6 — Voice & Video Lounges
- Merged `feat/live-media` (Phase 5) into `main` (`a6c94ba`).
- Extended `POST /api/livekit/token` to support both watch-room voice/video mode (`roomId`, `mode: "voice"`) and community voice channels (`channelId` with server-side `can_access_channel` check).
- Built `VoiceVideoLounge` (`src/components/media/VoiceVideoLounge.tsx`) with opt-in mic/camera (never auto-enabled), echo cancellation / noise suppression / AGC, device selectors & diagnostics, active-speaker highlight, and a selective video subscription cap (max 6 camera tracks, prioritizing active speakers).
- Wired `VoiceVideoLounge` into community voice channels and added a lazy-loaded `Voice & Video` tab in `WatchRoomClient`.

### Phase 5 — Screen Sharing & 100-Person Room Foundation (LiveKit SFU)
- Merged Phases 2–4 (`feat/watch-rooms`) into `main` (`844443e`).
- Added `livekit-client` and `livekit-server-sdk`.
- Added server-only LiveKit configuration helper (`src/lib/livekit/env.ts`) and authorized `POST /api/livekit/token` endpoint issuing short-lived (`15m`) scoped JWTs with rate limiting and room-role permission checks.
- Built adaptive `ScreenSharePanel` (lazy-loaded via `next/dynamic`) with explicit user-gesture capture, quality presets (`480p15`, `720p30`, `1080p30`), audio opt-in, `SHARING LIVE` badge, reconnect & connection-quality indicators, and clear error states.
- Added explicit `YouTube Sync` vs `Screen Share (SFU)` mode switcher inside `WatchRoomClient`.
- Added progressive 100-participant token load-test harness (`scripts/load-test-rooms.mjs`) and honest testing methodology docs (`docs/realtime-load-testing.md`).

### Phase 4 — Watch Rooms & Synchronized YouTube
- Added SQL migration `supabase/migrations/20261225000003_phase4_watch_rooms.sql` with `watch_rooms`, `room_participants`, `room_invites`, `room_playback_state`, `room_messages`, atomic `join_watch_room` RPC (enforcing lock, privacy, invite expiry/uses, and capacity), strict RLS policies, and Realtime publication setup.
- Added safe YouTube URL/ID parser and Zod schemas (`src/features/watch-rooms/schemas.ts`) plus server-authorized room and playback actions (`src/features/watch-rooms/actions.ts`).
- Built `YouTubeSyncPlayer` using the official YouTube IFrame Player API with drift correction (`2.5s` threshold), late-joiner sync, embed/restriction error handling, and explicit `EMBEDDED YOUTUBE SYNC` indicator.
- Built `WatchRoomClient` with dominant video surface, live chat, participant list, host/co-host controls (load video, play/pause/restart, invite link, lock/unlock, promote/demote co-host, kick, end room), and inline report trigger.
- Added `/rooms` and `/rooms/[id]` routes and linked **Watch Rooms** in `PlatformShell`.

### Phase 3 — Friends, Communities & Messaging
- Added support for `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (with fallback to legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY`) on `feat/auth-profiles` (`585c346`).
- Added SQL migration `supabase/migrations/20261225000002_phase3_social_messaging.sql` with `friend_requests`, `friendships`, `blocks`, `communities`, `community_memberships`, `community_channels`, `conversations`, `conversation_participants`, `messages`, `message_reactions`, `notifications`, `reports`, helper functions, strict RLS policies, and Realtime publication setup.
- Added sliding-window rate limiter baseline (`src/lib/rate-limit.ts`) for friend requests, messages, and reports.
- Implemented server-validated domain actions for social graph (friend requests, canonical friendships, block/unblock cleanup), communities (create/join/leave, role-gated channels, role management), messaging (DMs/groups, block checks, edit/soft-delete, emoji reactions, notifications), and private moderation reports.
- Updated `PlatformShell` sidebar with active `Friends`, `Communities`, `Messages`, and `Notifications` (with unread badge count) routes.
- Built shared realtime `MessageThread` component with Supabase Realtime `postgres_changes` subscriptions, "Load earlier" pagination, replies, edit/delete, emoji reactions, and inline report button.

### Phase 2 — Backend Foundation, Auth & Profiles
- Merged `feat/landing-experience` into `main` (`c750fa5`).
- Added `@supabase/supabase-js`, `@supabase/ssr`, and `zod`; removed unused `@eslint/eslintrc`.
- Added SQL migration `supabase/migrations/20261225000001_phase2_profiles.sql` with `profiles`, `user_preferences`, auto-provisioning trigger, and strict Row Level Security (RLS) policies.
- Added typed Supabase helpers (`src/lib/supabase/*`), Next.js 16 `src/proxy.ts` session refresh & route protection, and safe env detection.
- Implemented server-validated auth flows (sign up, sign in, Google OAuth, sign out, forgot/reset password, PKCE `/auth/callback`) with open-redirect sanitization and email-enumeration protection.
- Built protected Discord-inspired `PlatformShell`, `/dashboard`, and persisted `/settings` profile & privacy editor.

### Phase 1 — Brand, Design System & Immersive Neon Nexus Landing
- Scaffolded Next.js 16 App Router with React 19, TypeScript strict mode (`5.9.3`), Tailwind CSS v4, and ESLint 9.
- Added brand design tokens, `Space Grotesk` / `Inter` / `JetBrains Mono` typography (`next/font/google`), and original V-shaped voxel portal emblem (`VyboraLogo`).
- Built lazy-loaded Three.js / React Three Fiber procedural **Neon Nexus** voxel city (`NeonNexusScene`) using instanced meshes, with WebGL unavailability/context-loss fallback (`NeonNexusFallback`), error boundary, and `prefers-reduced-motion` toggle.
- Added optional user-initiated Web Audio ambient sound control (off by default, volume persisted in `localStorage`).
- Built responsive landing experience with Watch Together mode switcher, Communities pillars, Voice & Share reliability notes, Discovery concept previews with category filter + empty state, and Closing Portal CTA.
- Added reusable UI state patterns (`LoadingPanel`, `EmptyState`, `ErrorState`, `StatusBadge`).
- Added visual auth-screen shells at `/login` and `/signup` clearly labeled as Phase 1 UI shells (form submission intentionally disabled until Phase 2 Supabase auth).

### Phase 0 — Workspace & GitHub Foundation
- Initialized Git repository on `main`.
- Connected private GitHub repository `ifazulhq/vybora`.
- Added `.gitignore`, `.env.example`, `README.md`, `CHANGELOG.md`, and `docs/architecture.md`.
- Standardized package management on `pnpm`.
