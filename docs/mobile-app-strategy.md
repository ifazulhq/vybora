# VYBORA — Mobile & Cross-Platform App Strategy

## Stage 1 — Installable Progressive Web App (Implemented)

- Native Next.js Web App Manifest (`src/app/manifest.ts`) with VYBORA branding (`#080810` Void Black, `#914CFF` Voxel Purple, `standalone` display).
- Scalable SVG brand icon (`src/app/icon.svg`) using the original V-shaped voxel portal emblem.
- Dedicated offline/reconnecting screen (`src/app/offline/page.tsx`).
- Responsive sidebar drawer and mobile-aware room layouts across all core routes.

## Stage 2 — Mobile Web Hardening (Next)

- Add web service worker caching strictly for static app shell & `/offline` (never caching authenticated API responses or private room data).
- Add mobile network-switch testing (Wi-Fi ↔ 4G/5G) for LiveKit ICE restart and YouTube sync recovery.
- Optional Web Push notifications (requires explicit user opt-in and VAPID/provider approval).

## Stage 3 — React Native / Expo App (Future)

Reuse the **exact same backend services and contracts** without duplicating server business logic:

- **Auth & Data:** `@supabase/supabase-js` with Expo SecureStore for session persistence; existing RLS policies apply identically.
- **Validation & Contracts:** Share Zod schemas and TypeScript DTOs (`src/features/*/schemas.ts`, `src/types/database.ts`) in a monorepo package (`packages/shared`) once native development begins.
- **Realtime Media:** `@livekit/react-native` connecting to the existing `POST /api/livekit/token` endpoint (same short-lived scoped JWTs and SFU topology).
- **Embedded Video:** Official provider mobile SDK / WebView embeds only — respecting provider terms, DRM, and embed permissions.
- **Store Compliance:** Complete Privacy Policy, Account Deletion flow, UGC report/block enforcement, and content moderation readiness before any App Store / Play Store submission.

## Non-Goals

- Do not fork backend APIs for mobile.
- Do not promise zero lag on cellular networks; use adaptive bitrate and selective video subscriptions.
- Do not enable paid push/store accounts without explicit owner approval.
