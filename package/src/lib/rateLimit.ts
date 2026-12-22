/**
 * Per-IP rate limiter for API routes.
 * Uses Upstash Redis REST API when UPSTASH_REDIS_REST_URL & UPSTASH_REDIS_REST_TOKEN
 * are configured (recommended for serverless/multi-instance production deployments),
 * with a bounded in-memory fallback for single-instance/local development.
 */

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

const inMemoryStore = new Map<string, RateLimitEntry>();
const MAX_IN_MEMORY_KEYS = 5000;

function cleanupExpiredEntries(now: number) {
  if (inMemoryStore.size <= MAX_IN_MEMORY_KEYS) return;
  for (const [key, entry] of inMemoryStore.entries()) {
    if (entry.resetAt <= now) {
      inMemoryStore.delete(key);
    }
  }
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

async function checkUpstashRateLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<RateLimitResult | null> {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL?.trim().replace(/\/$/, "");
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!redisUrl || !redisToken) return null;

  try {
    const incrRes = await fetch(`${redisUrl}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${redisToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", key],
        ["PTTL", key],
      ]),
      signal: AbortSignal.timeout(3000),
    });

    if (!incrRes.ok) return null;
    const results = (await incrRes.json()) as Array<{ result?: number }>;
    const count = Number(results?.[0]?.result ?? 1);
    let pttl = Number(results?.[1]?.result ?? -1);

    if (count === 1 || pttl < 0) {
      await fetch(`${redisUrl}/pexpire/${encodeURIComponent(key)}/${windowMs}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${redisToken}` },
        signal: AbortSignal.timeout(3000),
      });
      pttl = windowMs;
    }

    const remaining = Math.max(0, limit - count);
    const retryAfterSeconds = Math.max(1, Math.ceil(pttl / 1000));
    return {
      allowed: count <= limit,
      remaining,
      retryAfterSeconds,
    };
  } catch (err) {
    console.warn("[RATE_LIMIT] Upstash Redis unavailable, falling back to memory:", err);
    return null;
  }
}

export async function checkRateLimit(
  identifier: string,
  options?: { limit?: number; windowMs?: number; prefix?: string }
): Promise<RateLimitResult> {
  const limit =
    options?.limit ??
    (Number(process.env.CONTACT_RATE_LIMIT_MAX) > 0
      ? Number(process.env.CONTACT_RATE_LIMIT_MAX)
      : 5);
  const windowMs =
    options?.windowMs ??
    (Number(process.env.CONTACT_RATE_LIMIT_WINDOW_MS) > 0
      ? Number(process.env.CONTACT_RATE_LIMIT_WINDOW_MS)
      : 10 * 60 * 1000);
  const prefix = options?.prefix ?? "rl:contact-inquiry";
  const key = `${prefix}:${identifier}`;

  const redisResult = await checkUpstashRateLimit(key, limit, windowMs);
  if (redisResult) return redisResult;

  const now = Date.now();
  cleanupExpiredEntries(now);

  const existing = inMemoryStore.get(key);
  if (!existing || existing.resetAt <= now) {
    inMemoryStore.set(key, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: Math.max(0, limit - 1),
      retryAfterSeconds: Math.ceil(windowMs / 1000),
    };
  }

  existing.count += 1;
  const remaining = Math.max(0, limit - existing.count);
  const retryAfterSeconds = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));

  return {
    allowed: existing.count <= limit,
    remaining,
    retryAfterSeconds,
  };
}
