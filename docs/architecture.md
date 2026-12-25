# VYBORA — Architecture Notes

## System Overview

VYBORA separates **application state**, **realtime app events**, **embedded video playback**, and **WebRTC media forwarding** into distinct responsibilities:

- **Web Client (Next.js App Router + TypeScript strict):** Renders the UI, manages transient client state (Zustand), embeds the official YouTube IFrame Player per client, and connects to LiveKit for WebRTC media.
- **Server / API Layer:** Validates all external inputs, enforces authentication and authorization server-side (deny by default), handles transactional room admission/capacity checks, and issues short-lived scoped LiveKit tokens.
- **PostgreSQL (Supabase):** Source of truth for durable records (profiles, friendships, blocks, communities, channels, messages, watch rooms, playback state, events, notifications, reports, audit logs).
- **Redis (Phase 3+):** Rate limiting, ephemeral coordination, and caching where needed.
- **Realtime Events (Supabase Realtime):** Presence and database-driven application events — never used as a substitute for an SFU.
- **LiveKit SFU (Phase 5+):** Selective Forwarding Unit for screen sharing, voice, and video with adaptive bitrate and selective camera subscriptions.

## Media Mode Separation

1. **Embedded synchronized playback (YouTube):** Official IFrame Player API on each client, synchronized via authoritative versioned room playback state and careful drift correction. VYBORA never downloads, proxies, or relays YouTube video bytes.
2. **Screen sharing:** Browser-native capture triggered only by explicit user gesture, forwarded via LiveKit SFU with visible share state and stop controls.
3. **Voice & video:** Adaptive WebRTC tracks via LiveKit SFU, active-speaker layouts, and selective subscriptions (do not subscribe to all cameras simultaneously at 100-participant scale).

## Planned Domain Modules

- `identity` / `auth`
- `profiles`
- `social-graph` (friends, blocks, presence)
- `communities` (roles, memberships, channels, invites)
- `messaging`
- `watch-rooms`
- `playback-sync`
- `media` (LiveKit SFU)
- `discovery`
- `events`
- `notifications`
- `moderation` & `admin`

Folders and packages are created incrementally when each phase implements real functionality.

## Security & Privacy Baselines

- Secrets remain strictly server-side; `.env.example` contains placeholders only.
- Authorization is enforced server-side on every protected endpoint; never trust client-supplied roles, owner IDs, or counts.
- Block rules apply across messaging, room invitations, and presence visibility.
- Private room metadata must never leak through public discovery endpoints.
- Structured logs exclude message contents, access tokens, and sensitive personal data.
