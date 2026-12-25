# VYBORA — Realtime Media & 100-Participant Load Testing

## LiveKit Architecture & Free Build Plan Setup

VYBORA supports both **LiveKit Cloud (Build free tier during development)** and **self-hosted LiveKit** using the exact same server-only environment variables:

```env
LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_API_KEY=your-livekit-api-key
LIVEKIT_API_SECRET=your-server-only-livekit-api-secret
```

- All secrets stay strictly server-side in `.env.local` (gitignored).
- `POST /api/livekit/token` verifies Supabase authentication, checks room/channel membership, rate-limits requests, and issues short-lived (`15m`) scoped JWT tokens.
- `GET /api/livekit/status` safely reports `{ configured, host, isLiveKitCloud }` without ever exposing keys or secrets.
- When LiveKit variables are missing, the API returns HTTP `503` (`LIVEKIT_UNCONFIGURED`) and the UI shows an honest setup notice — never fake connections or mock media streams.
- Switching from LiveKit Cloud Build to a self-hosted LiveKit cluster only requires updating `LIVEKIT_URL`, `LIVEKIT_API_KEY`, and `LIVEKIT_API_SECRET`.

### Honest Free-Tier Boundaries

- The LiveKit Cloud **Build** plan is intended for development, prototyping, and small multi-participant testing — **not** unlimited usage or 100-person production watch rooms.
- Do not enable paid plans or billing upgrades without explicit owner approval.
- Track participant-minutes, egress bandwidth, and regional latency before sizing production infrastructure.

## Media Mode Separation

- **Embedded YouTube Sync (Phase 4):** Each client embeds YouTube directly via the official IFrame Player API. VYBORA does **not** relay YouTube video bytes.
- **Screen Sharing (Phase 5):** Host/co-host publishes a single WebRTC screen-share track to LiveKit SFU. Viewers subscribe with `adaptiveStream: true` and `dynacast: true`.
- **Voice & Video (Phase 6):** Opt-in mic/camera (never auto-enabled), echo cancellation/noise suppression/AGC, device diagnostics, active-speaker highlight, and a **max 6 simultaneous camera subscription cap** prioritizing active speakers.

## Tests Performed vs. Pending

### Actually Performed (Automated / Local)
- [x] `pnpm build`, `pnpm typecheck`, `pnpm lint` pass with LiveKit client & server SDKs integrated.
- [x] `node scripts/load-test-rooms.mjs 100` dry-run JWT signing benchmark (`2`: `14.82ms`, `10`: `7.5ms`, `25`: `2.93ms`, `50`: `9.12ms`, `100`: `8.69ms` / `0.087ms` per token).

### Pending (Requires Live Credentials & Real Devices)
- [ ] `GET /api/livekit/status` returning `{ configured: true }` against a real LiveKit Cloud Build project.
- [ ] `POST /api/livekit/token` minting verified end-to-end with a signed-in Supabase user.
- [ ] Real microphone + camera join/mute/device-switch across 2+ real browsers/devices.
- [ ] Screen-share start/stop, audio capture, and `NotAllowedError` permission-denial test.
- [ ] Network reconnect / Wi-Fi drop recovery test.
- [ ] Progressive staging SFU load test (`lk load-test`) at `10 → 25 → 50 → 100` subscribers recording CPU, egress Mbps, packet loss, and cost per room-hour.

## Honest Caveat

Simulated token benchmarks or CLI subscribers are **not** equivalent to 100 real devices on diverse home/mobile networks. VYBORA never promises zero lag.
