# VYBORA

> **ENTER YOUR WORLD.**

**Live Demo:** [https://vybora-taupe.vercel.app](https://vybora-taupe.vercel.app)

A full-stack social entertainment platform set in **Neon Nexus** — bringing friends and communities together to watch synchronized video, share screens, join voice/video lounges, chat in real time, and explore an animated 3D isometric voxel world.

---

## Highlights

- **Living 3D Isometric Voxel World** — Interactive Three.js / React Three Fiber **Neon Nexus** diorama with an animated river, fountain, shuttle bus, express train, walking explorers, cruising airship, floating pixel cubes, **Isometric ↔ Flat** perspective toggle, cached WebGL fallback, and `prefers-reduced-motion` support.
- **Persistent Voxel Ambient Audio** — Original procedural Web Audio soundtrack (felt-piano/kalimba chord progressions + damped echo delay) with tactile turn-on/turn-off chimes, live animated equalizer button, and **automatic video-audio muting** whenever YouTube, Vimeo/Twitch embeds, remote screen-share audio, live voice chat, or native HTML media plays with audible sound.
- **Watch Rooms & Virtual Cinema** — Synchronized watch rooms powered by the official **YouTube IFrame Player API** (plus official **Vimeo** and **Twitch** embeds), host/co-host playback controls, room locks, invite links, live room chat, interactive polls, host room deletion, and an opt-in 3D **Virtual Cinema** lounge.
- **Screen Sharing, Voice & Video** — **LiveKit WebRTC SFU** integration with server-generated room tokens, adaptive screen-share profiles (`480p` / `720p` / `1080p`), tab/system audio capture, active speaker highlights, selective 6-camera subscription caps, and device permission diagnostics.
- **Social Graph & Communities** — Friends, requests, block enforcement, presence status, communities with text/voice/watch channels and roles, persistent DMs and group chats with emoji reactions, scheduled **Events** with RSVPs, collaborative **Watchlists**, **Discover** search, and in-app notifications.
- **Custom Profile Pictures & Voxel Avatar Catalog** — Choose from 12 original Neon Nexus pixel/voxel avatars or upload from your device gallery (client-side `512×512` square crop/compression stripping EXIF metadata + server-side magic-byte/MIME/2 MB validation stored in Supabase Storage with owner-scoped RLS).
- **Security & PWA Ready** — Supabase Auth + Row Level Security across all tables, explicit server-side auth & ownership checks on every mutation, CSP & HTTP security headers, immutable moderation audit-log schema, branded `404`/error boundaries, PWA manifest + `/offline` fallback, and built-in Node unit tests (`pnpm test`).

## Visual System & Typography

- **Universe:** Neon Nexus (original futuristic voxel world)
- **Palette:** Void Black `#050508` · Deep Space `#11111D` · Voxel Purple `#914CFF` · Electric Cyan `#00D5FF` · Neon Pink `#FF4FC8` · Gold `#FFD23F` · Mint `#2CE59B` · Ice White `#F5F3FF`
- **Typography:** [Pixelify Sans](https://fonts.google.com/specimen/Pixelify+Sans) (voxel display headers) · [Oxanium](https://fonts.google.com/specimen/Oxanium) (UI labels, metadata & buttons) · [Inter](https://fonts.google.com/specimen/Inter) (body copy & forms) — all SIL Open Font License.

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Framework** | Next.js 16 (App Router, Turbopack), React 19, TypeScript (`strict: true`) |
| **Styling & Motion** | Tailwind CSS v4, Framer Motion, Lucide Icons |
| **3D Graphics** | Three.js, React Three Fiber, Drei (lazy-loaded + WebGL fallback) |
| **Auth, DB & Storage** | Supabase Auth, PostgreSQL (RLS + explicit grants), Realtime, Storage |
| **Realtime Media** | Official YouTube IFrame Player API, Vimeo/Twitch official embeds, LiveKit WebRTC SFU |
| **Validation & Tests** | Zod v4, Node built-in test runner (`node --test`) |
| **Package Manager** | `pnpm` |

## Local Development

### 1. Install dependencies

Requires **Node.js `>= 20`** and **`pnpm`**.

```bash
pnpm install
cp .env.example .env.local
```

### 2. Configure environment variables

Set these in `.env.local` (never commit real secrets):

| Variable | Visibility | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | Public | Base app URL (e.g. `http://localhost:3000` or your Vercel domain) |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public | Supabase publishable key (`sb_publishable_...`; legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY` also supported) |
| `LIVEKIT_URL` | Server-only | LiveKit Cloud or self-hosted `wss://...` URL |
| `LIVEKIT_API_KEY` | Server-only | LiveKit API key (for server-signed room tokens) |
| `LIVEKIT_API_SECRET` | Server-only | LiveKit API secret (never exposed to browser) |

### 3. Run Supabase SQL migrations in order

Open **Supabase → SQL Editor** and execute each migration once in order:

1. [`20261225000001_phase2_profiles.sql`](supabase/migrations/20261225000001_phase2_profiles.sql) — profiles, preferences, signup trigger & RLS
2. [`20261225000002_phase3_social_messaging.sql`](supabase/migrations/20261225000002_phase3_social_messaging.sql) — friends, blocks, communities, channels, messages, notifications & reports
3. [`20261225000003_phase4_watch_rooms.sql`](supabase/migrations/20261225000003_phase4_watch_rooms.sql) — watch rooms, atomic admission, invites, playback sync & room chat
4. [`20261225000004_phase7_events.sql`](supabase/migrations/20261225000004_phase7_events.sql) — scheduled events & RSVPs
5. [`20261225000005_phase8_watchlists_polls.sql`](supabase/migrations/20261225000005_phase8_watchlists_polls.sql) — watchlists & room polls
6. [`20261225000006_phase9_audit_moderation.sql`](supabase/migrations/20261225000006_phase9_audit_moderation.sql) — admin roster, immutable audit log & staff report triage RLS
7. [`20261225000007_fix_table_grants.sql`](supabase/migrations/20261225000007_fix_table_grants.sql) — least-privilege `GRANT`s for `authenticated` + profile backfill
8. [`20261226000008_avatars_and_room_delete.sql`](supabase/migrations/20261226000008_avatars_and_room_delete.sql) — public `avatars` Storage bucket + host watch room `DELETE` grant & RLS

In **Supabase → Authentication → URL Configuration**, add your Redirect URLs:
- `http://localhost:3000/auth/callback`
- `https://<your-production-domain>/auth/callback`

### 4. Start & verify

```bash
pnpm dev        # Local development server
pnpm build      # Production build
pnpm typecheck  # TypeScript strict check
pnpm lint       # ESLint check
pnpm test       # Built-in Node unit tests
```

## Key Endpoints

- `GET /api/health` — safe configuration health check (never exposes keys or secrets)
- `GET /api/livekit/status` — LiveKit readiness status (no credentials returned)
- `POST /api/livekit/token` — authenticated server-signed LiveKit room token minting (fail-closed `401` when unauthenticated)

## Documentation

- [Architecture Notes](docs/architecture.md)
- [Realtime Media & Load Testing](docs/realtime-load-testing.md)
- [Security & Operations Runbook](docs/security-and-operations.md)
- [Mobile & Cross-Platform App Strategy](docs/mobile-app-strategy.md)
- [Environment Variable Template](.env.example)
- [Changelog](CHANGELOG.md)

## Principles & Constraints

- Uses only official embedded media APIs (YouTube IFrame Player API, official Vimeo/Twitch embeds); never downloads, proxies, or bypasses DRM or embed restrictions.
- All database secrets and LiveKit private credentials stay strictly server-side and out of Git.
- LiveKit free Build tier limits apply during development; production room capacity (e.g. 100 concurrent participants) must be validated with real load testing against the chosen infrastructure tier.
- Original **VYBORA / Neon Nexus** brand identity, procedural audio, and voxel SVG avatars — zero proprietary third-party game fonts, music, or assets.
