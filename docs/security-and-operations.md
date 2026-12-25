# VYBORA — Security, Hardening & Operations Runbook

## Security Controls Implemented

- **Authentication & Sessions:** Supabase Auth with `@supabase/ssr` cookies, Next.js 16 `src/proxy.ts` refresh & route protection, PKCE `/auth/callback`, open-redirect sanitization, and email-enumeration-safe password reset.
- **Database Integrity & RLS:** Row Level Security enabled on every user-facing table across migrations `000001`–`000006`, canonical symmetric friendships, atomic `join_watch_room` admission with row locks, and append-only `moderation_audit_logs`.
- **Server-Side Authorization:** Every mutation validates inputs with Zod and checks user identity, ownership, membership, or role server-side.
- **LiveKit Secret Isolation:** `LIVEKIT_API_SECRET` is strictly server-only (`POST /api/livekit/token` issues `15m` scoped JWTs). `GET /api/livekit/status` and `GET /api/health` never return secrets.
- **HTTP Security Headers:** Configured in `next.config.ts` (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and Content-Security-Policy scoped for YouTube IFrame API, Supabase, and LiveKit Cloud).
- **Rate Limiting:** Single-instance sliding-window limiter (`src/lib/rate-limit.ts`) on friend requests, messages, room creation, reports, and LiveKit token requests. *(Swap to Redis before multi-instance production scaling.)*

## Secret Rotation Procedure

1. Rotate compromised keys immediately in the Supabase or LiveKit dashboard.
2. Update `.env.local` (dev) and hosting provider secrets (staging/prod).
3. Never commit `.env.local` or secret files. If a secret was ever committed, rotate it first, then purge Git history safely.

## Pre-Launch Checklist (Pending Before Public Release)

- [ ] Replace CSP `'unsafe-inline' 'unsafe-eval'` with nonce-based strict CSP where compatible with Next.js production builds.
- [ ] Switch `src/lib/rate-limit.ts` to managed Redis for multi-instance deployments.
- [ ] Run Supabase RLS tests across two real non-admin accounts (verify IDOR, private room leakage, blocked-user bypass, and role escalation are denied).
- [ ] Configure automated PostgreSQL backups and verify a restore drill in staging.
- [ ] Review Terms of Service, Privacy Policy, Community Guidelines, and copyright/embed compliance.
- [ ] Run real-device LiveKit Cloud / staging SFU tests and `lk load-test` before claiming production room capacities.
- [ ] Configure error tracking & structured alerting (Sentry / OpenTelemetry).
- [ ] Obtain explicit owner approval before enabling any paid infrastructure or public deployment.

## Rollback Procedure

1. **Web app:** Roll back to the previous verified Git commit / deployment on your hosting platform.
2. **Database migrations:** Prefer forward-only fix migrations. Only roll back destructive schema changes after confirming a verified backup.
3. **Health check:** Probe `GET /api/health` and verify `status: "ok"` and expected `services` flags after every deploy.
