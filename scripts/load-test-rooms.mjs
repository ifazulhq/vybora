#!/usr/bin/env node
/**
 * VYBORA Phase 5 — Progressive 100-Participant Token/Room Load-Test Harness
 *
 * NOTE: Simulated token generation & HTTP probes are NOT equivalent to 100 real
 * devices streaming WebRTC over real consumer networks. Use this script to
 * benchmark token minting latency and SFU admission thresholds before running
 * real-device and LiveKit CLI (`lk load-test`) tests.
 *
 * Usage:
 *   LIVEKIT_API_KEY=... LIVEKIT_API_SECRET=... node scripts/load-test-rooms.mjs [participants=100]
 */
import { performance } from "node:perf_hooks";
import { AccessToken } from "livekit-server-sdk";

const stages = [2, 10, 25, 50, 100];
const targetMax = Math.min(100, Math.max(2, Number(process.argv[2] ?? 100)));

const apiKey = process.env.LIVEKIT_API_KEY || "dev-benchmark-key";
const apiSecret =
  process.env.LIVEKIT_API_SECRET || "dev-benchmark-secret-min-32-chars-000";

const isDryRun = !process.env.LIVEKIT_API_KEY || !process.env.LIVEKIT_API_SECRET;

async function benchmarkStage(count) {
  const start = performance.now();
  const roomName = `vybora-loadtest-${count}`;

  const tokens = await Promise.all(
    Array.from({ length: count }, async (_, i) => {
      const token = new AccessToken(apiKey, apiSecret, {
        identity: `sim-user-${i + 1}`,
        name: `Sim User ${i + 1}`,
        ttl: "15m",
      });
      token.addGrant({
        room: roomName,
        roomJoin: true,
        canSubscribe: true,
        canPublish: i === 0, // single host screen share publisher
      });
      return token.toJwt();
    })
  );

  const elapsedMs = performance.now() - start;
  return {
    count,
    minted: tokens.length,
    elapsedMs: Number(elapsedMs.toFixed(2)),
    avgMsPerToken: Number((elapsedMs / count).toFixed(3)),
  };
}

console.log(
  `VYBORA LiveKit Token Benchmark (${isDryRun ? "DRY RUN — placeholder signing keys" : "CONFIGURED KEYS"})`
);
console.log("Stages:", stages.filter((s) => s <= targetMax).join(", "));
console.log("");

for (const count of stages.filter((s) => s <= targetMax)) {
  const result = await benchmarkStage(count);
  console.log(
    `[stage ${String(result.count).padStart(3, " ")}] minted=${result.minted} total=${result.elapsedMs}ms avg=${result.avgMsPerToken}ms/token`
  );
}

console.log(
  "\nReminder: For real WebRTC media load testing (1 host screen share -> N subscribers), run LiveKit's official `lk load-test` against a staging SFU cluster and record egress/CPU/packet-loss metrics."
);
