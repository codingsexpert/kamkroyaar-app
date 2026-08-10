/**
 * lib/server/rate-limiter.ts
 * Production-grade in-memory IP-based rate limiter.
 * Works on any Node.js runtime (VPS, Docker, Vercel Node).
 *
 * Strategy: Sliding window counter per IP, cleared every 60 seconds.
 * Limits: 20 requests per minute per IP on API routes.
 */

interface RateLimitEntry {
  count: number
  resetAt: number
}

// Single global Map — persists across requests in the same Node process
const ipStore = new Map<string, RateLimitEntry>()

// Clean up expired entries every 5 minutes to prevent memory leak
setInterval(() => {
  const now = Date.now()
  for (const [key, entry] of ipStore.entries()) {
    if (now >= entry.resetAt) {
      ipStore.delete(key)
    }
  }
}, 5 * 60 * 1000)

export interface RateLimitOptions {
  /** Maximum number of requests per window. Default: 20 */
  limit?: number
  /** Window duration in milliseconds. Default: 60000 (1 minute) */
  windowMs?: number
}

export interface RateLimitResult {
  success: boolean
  limit: number
  remaining: number
  resetAt: number
}

/**
 * Check if an IP is within the rate limit.
 * @param ip  Client IP address string
 * @param key  Unique key to namespace this limit (e.g. "protect-pdf")
 */
export function checkRateLimit(
  ip: string,
  key: string,
  options: RateLimitOptions = {}
): RateLimitResult {
  const limit = options.limit ?? 20
  const windowMs = options.windowMs ?? 60_000

  const storeKey = `${key}:${ip}`
  const now = Date.now()

  const existing = ipStore.get(storeKey)

  if (!existing || now >= existing.resetAt) {
    // New window
    const entry: RateLimitEntry = { count: 1, resetAt: now + windowMs }
    ipStore.set(storeKey, entry)
    return { success: true, limit, remaining: limit - 1, resetAt: entry.resetAt }
  }

  if (existing.count >= limit) {
    return { success: false, limit, remaining: 0, resetAt: existing.resetAt }
  }

  existing.count += 1
  return { success: true, limit, remaining: limit - existing.count, resetAt: existing.resetAt }
}

/**
 * Extract the real client IP from a NextRequest.
 * Handles Cloudflare, Vercel, and direct connection headers.
 */
export function getClientIp(req: { headers: { get: (key: string) => string | null } }): string {
  return (
    req.headers.get("cf-connecting-ip") ||       // Cloudflare
    req.headers.get("x-real-ip") ||              // Nginx proxy
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || // Load balancer
    "127.0.0.1"
  )
}
