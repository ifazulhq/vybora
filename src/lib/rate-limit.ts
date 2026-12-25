/**
 * Lightweight in-memory sliding-window rate limiter for single-instance dev/MVP.
 * Swap to Redis (Upstash / ioredis) when scaling to multiple server instances.
 */
const buckets = new Map<string, number[]>();

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  const cutoff = now - windowMs;
  const existing = buckets.get(key) ?? [];
  const active = existing.filter((ts) => ts > cutoff);

  if (active.length >= limit) {
    const oldest = active[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    buckets.set(key, active);
    return { allowed: false, retryAfterSeconds };
  }

  active.push(now);
  buckets.set(key, active);

  // Opportunistic pruning to keep memory bounded
  if (buckets.size > 2000) {
    for (const [k, timestamps] of buckets.entries()) {
      const stillActive = timestamps.filter((ts) => ts > cutoff);
      if (stillActive.length === 0) buckets.delete(k);
    }
  }

  return { allowed: true, retryAfterSeconds: 0 };
}
