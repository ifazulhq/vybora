# VYBORA

> **ENTER YOUR WORLD.**

A social entertainment platform set in **Neon Nexus** — bringing friends and communities together to watch, play, chat, and share experiences in immersive social spaces.

---

## Brand & Design Direction

- **Product:** VYBORA
- **Tagline:** ENTER YOUR WORLD.
- **Universe:** Neon Nexus
- **Visual direction:** Cinematic Neon (original voxel-inspired city in a futuristic universe)
- **Palette:** Void Black `#080810` · Deep Space `#11111D` · Obsidian `#1A1929` · Voxel Purple `#914CFF` · Electric Cyan `#00D5FF` · Neon Pink `#FF4FC8` · Ice White `#F5F3FF` · Soft Grey `#9996AE`
- **Typography:** Pixelify Sans (voxel display headers) · Oxanium (UI labels/metadata — replacing JetBrains Mono) · Inter (body/forms)

## Planned Technical Baseline

- **Web App:** Next.js App Router, React, TypeScript (`strict: true`), Tailwind CSS
- **Package Manager:** `pnpm`
- **UI Motion & 3D:** Framer Motion, GSAP + ScrollTrigger (selective), Three.js / React Three Fiber / Drei (lazy-loaded with WebGL fallback and `prefers-reduced-motion` support)
- **State:** Zustand (focused client state only)
- **Backend / Data:** Supabase Auth & PostgreSQL, Supabase Realtime (presence/app events), optional Prisma ORM, Redis (ephemeral coordination & rate limiting)
- **Media:** Official YouTube IFrame Player API (client-side synchronized embeds) and LiveKit WebRTC SFU (screen sharing, voice, and video)
- **Observability:** Sentry / OpenTelemetry (when enabled)

Dependencies are added only in the phase that requires them.

## Local Setup

1. Ensure **Node.js** `>= 20` (current environment: `v24.18.0`) and **pnpm** are installed.
2. Copy `.env.example` to `.env.local` and fill in values once backend phases begin:
   ```bash
   cp .env.example .env.local
   ```
   Never commit `.env` or `.env.local`.
3. Install dependencies and run the development server:
   ```bash
   pnpm install
   pnpm dev
   ```
   Open [http://localhost:3000](http://localhost:3000). Available scripts: `pnpm dev`, `pnpm build`, `pnpm start`, `pnpm lint`, `pnpm typecheck`.

### Connecting Supabase (Phase 2)

1. In your local `.env.local` (already gitignored), set:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
2. In your Supabase project's **SQL Editor**, run the migrations in order:
   - [supabase/migrations/20261225000001_phase2_profiles.sql](supabase/migrations/20261225000001_phase2_profiles.sql)
   - [supabase/migrations/20261225000002_phase3_social_messaging.sql](supabase/migrations/20261225000002_phase3_social_messaging.sql)
   - [supabase/migrations/20261225000003_phase4_watch_rooms.sql](supabase/migrations/20261225000003_phase4_watch_rooms.sql)
   - [supabase/migrations/20261225000004_phase7_events.sql](supabase/migrations/20261225000004_phase7_events.sql)
   - [supabase/migrations/20261225000005_phase8_watchlists_polls.sql](supabase/migrations/20261225000005_phase8_watchlists_polls.sql)
   - [supabase/migrations/20261225000006_phase9_audit_moderation.sql](supabase/migrations/20261225000006_phase9_audit_moderation.sql)
3. In **Authentication → URL Configuration**, add `http://localhost:3000/auth/callback` to your Redirect URLs (and configure Google OAuth if you want Google sign-in).
4. Restart `pnpm dev`.

## Branch Policy & Git Workflow

- `main`: stable integration branch.
- Feature branches for substantial work: `feat/<topic>`, `fix/<topic>`, `docs/<topic>`, `chore/<topic>`, `test/<topic>`, `security/<topic>`.
- Conventional commit messages: `chore:`, `feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `perf:`, `security:`.
- Every task passes relevant lint, typecheck, test, build, and secret checks before committing.
- Never force-push or commit secrets.

## Phased Roadmap

- **Phase 0** — Workspace & GitHub foundation *(current)*
- **Phase 1** — Brand, design system & immersive Neon Nexus landing
- **Phase 2** — Backend foundation, auth & profiles
- **Phase 3** — Friends, communities & messaging
- **Phase 4** — Watch rooms & synchronized YouTube playback
- **Phase 5** — Screen sharing & 100-person room foundation (SFU)
- **Phase 6** — Voice & video
- **Phase 7** — Discovery, events & notifications
- **Phase 8** — Gamification & advanced experiences
- **Phase 9** — Admin, security & production hardening
- **Phase 10** — Optional expansion

## Documentation

- [Architecture Notes](docs/architecture.md)
- [Realtime Media & Load Testing](docs/realtime-load-testing.md)
- [Security & Operations Runbook](docs/security-and-operations.md)
- [Mobile & Cross-Platform App Strategy](docs/mobile-app-strategy.md)
- [Environment Variables](.env.example)
- [Changelog](CHANGELOG.md)

## Guiding Constraints

- Use only the official YouTube IFrame Player API for YouTube playback; no downloading, proxying, or re-streaming.
- Respect embed permissions, copyright, DRM, and provider terms.
- Never promise zero lag; target room capacities (such as 100 participants) must be validated with real load testing against the chosen infrastructure tier.
- Keep all credentials, service-role keys, and private API secrets server-side and out of Git.
