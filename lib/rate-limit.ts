/**
 * Basic per-IP limiter (fixed window, in memory).
 *
 * NOT reliable on serverless hosting: each Vercel function instance has its
 * own memory and instances come and go. For a durable limit use a shared
 * store such as Upstash Redis (@upstash/ratelimit) or Vercel KV. See README.
 */
const WINDOW_MS = 10 * 60 * 1000;
const MAX = 5;
const hits = new Map<string, { count: number; reset: number }>();

export function rateLimit(key: string, now: number): { ok: boolean } {
  const entry = hits.get(key);
  if (!entry || entry.reset <= now) {
    hits.set(key, { count: 1, reset: now + WINDOW_MS });
    if (hits.size > 5000) {
      for (const [k, v] of hits) if (v.reset <= now) hits.delete(k);
    }
    return { ok: true };
  }
  entry.count += 1;
  return { ok: entry.count <= MAX };
}
