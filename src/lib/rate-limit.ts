// In-memory sliding-window limiter. Enough for a single server process; with several
// instances each keeps its own counts, so a shared store (Redis/Postgres) would replace it.
const MAX_KEYS = 5000;
const hits = new Map<string, number[]>();

export type Limit = { max: number; windowMs: number };

export const limits = {
  message: { max: 20, windowMs: 60_000 },
  listing: { max: 10, windowMs: 3_600_000 },
  theft: { max: 5, windowMs: 3_600_000 },
  tracking: { max: 30, windowMs: 60_000 },
  serialLookup: { max: 30, windowMs: 60_000 },
  profile: { max: 20, windowMs: 60_000 },
  password: { max: 5, windowMs: 15 * 60_000 },
} satisfies Record<string, Limit>;

export function isRateLimited(key: string, { max, windowMs }: Limit, now = Date.now()): boolean {
  if (hits.size > MAX_KEYS) pruneRateLimits(Math.max(...Object.values(limits).map((l) => l.windowMs)), now);
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  return false;
}

// Drops idle keys so the map cannot grow without bound.
export function pruneRateLimits(windowMs: number, now = Date.now()) {
  for (const [key, times] of hits) {
    if (times.every((t) => now - t >= windowMs)) hits.delete(key);
  }
}

export function clientIp(headerList: Headers): string {
  return headerList.get("x-forwarded-for")?.split(",")[0]?.trim() || headerList.get("x-real-ip") || "local";
}

export function resetRateLimits() {
  hits.clear();
}
