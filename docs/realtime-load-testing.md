# VYBORA — Realtime Media & 100-Participant Load Testing

## Architecture Summary

- **Embedded YouTube Sync (Phase 4):** Each client embeds YouTube directly via the official IFrame Player API. VYBORA does **not** relay YouTube video bytes.
- **Screen Sharing (Phase 5):** Host/co-host publishes a single WebRTC screen-share track to **LiveKit SFU** using short-lived (`15m`) server-issued JWT tokens from `POST /api/livekit/token`. Viewers subscribe with `adaptiveStream: true` and `dynacast: true`.
- **Voice & Video (Phase 6):** Selective camera subscriptions and active-speaker layouts will ensure large watch rooms do not subscribe to 100 simultaneous full-resolution cameras.

## Environment Variables (Server-Only Secrets)

Add these to your local `.env.local` (never commit):

```env
LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_API_KEY=your-livekit-api-key
LIVEKIT_API_SECRET=your-server-only-livekit-api-secret
```

## Progressive Load-Testing Plan

1. **Token minting benchmark (local, no paid SFU required):**
   ```bash
   node scripts/load-test-rooms.mjs 100
   ```
   Verifies server-side JWT minting across stages `2`, `10`, `25`, `50`, and `100` participants.
2. **Real SFU media test (staging LiveKit Cloud / self-hosted cluster):**
   Use the official LiveKit CLI (`lk load-test`) with 1 screen-share publisher and progressively `10 → 25 → 50 → 100` subscribers. Record:
   - Join success rate & time to first video frame
   - SFU CPU, memory, and egress Mbps
   - Viewer packet loss, freeze count, and reconnect success
   - Estimated cost per active 100-viewer room-hour

## Honest Boundaries

- Simulated token benchmarks or CLI subscribers are **not** equivalent to 100 real devices on diverse home/mobile networks.
- VYBORA never promises zero lag; experience depends on host uplink, viewer downlink, device capability, and SFU region.
- Up to 100 participants is a **load-tested architectural target**, not a guaranteed limit on every free/starter tier.
