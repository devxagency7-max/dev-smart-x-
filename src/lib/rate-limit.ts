/**
 * Minimal in-memory fixed-window rate limiter.
 *
 * Scope: one serverless instance. It stops casual form spam and credential
 * stuffing from a single source, which is what the public endpoints need. For
 * distributed limits across every instance, swap the Map for Redis/Upstash.
 */
type Window = { count: number; resetAt: number };

const windows = new Map<string, Window>();

/** Drop expired entries so the Map cannot grow without bound. */
function sweep(now: number) {
  if (windows.size < 500) return;
  for (const [key, win] of windows) {
    if (win.resetAt <= now) windows.delete(key);
  }
}

export function rateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const now = Date.now();
  sweep(now);

  const existing = windows.get(key);
  if (!existing || existing.resetAt <= now) {
    windows.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: maxRequests - 1, retryAfterSeconds: 0 };
  }

  existing.count += 1;
  const allowed = existing.count <= maxRequests;
  return {
    allowed,
    remaining: Math.max(0, maxRequests - existing.count),
    retryAfterSeconds: allowed ? 0 : Math.ceil((existing.resetAt - now) / 1000),
  };
}
