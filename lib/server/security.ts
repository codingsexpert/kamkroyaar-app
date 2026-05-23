const filenameSafePattern = /[^a-zA-Z0-9._-]+/g
const controlCharPattern = /[\r\n"]/g

export function sanitizeFileName(fileName: string, fallback = "download.bin") {
  const trimmed = fileName.trim()
  const normalized = trimmed
    .replace(/[\\/]+/g, "-")
    .replace(filenameSafePattern, "-")
    .replace(/-+/g, "-")
    .replace(/^\.+/, "")
    .slice(0, 120)

  return normalized || fallback
}

export function buildAttachmentDisposition(fileName: string) {
  const safeFileName = sanitizeFileName(fileName).replace(controlCharPattern, "")
  return `attachment; filename="${safeFileName}"`
}

type RateLimitEntry = {
  count: number
  resetAt: number
}

const rateLimitStore = new Map<string, RateLimitEntry>()

function getClientIp(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for")
  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || "unknown"
  }

  return request.headers.get("x-real-ip") || "unknown"
}

function pruneExpiredEntries(now: number) {
  if (rateLimitStore.size < 500) return

  for (const [key, value] of rateLimitStore.entries()) {
    if (value.resetAt <= now) {
      rateLimitStore.delete(key)
    }
  }
}

export function checkRateLimit(
  request: Request,
  opts: {
    namespace: string
    limit: number
    windowMs: number
  }
) {
  const now = Date.now()
  pruneExpiredEntries(now)

  const clientIp = getClientIp(request)
  const key = `${opts.namespace}:${clientIp}`
  const existing = rateLimitStore.get(key)

  if (!existing || existing.resetAt <= now) {
    const resetAt = now + opts.windowMs
    rateLimitStore.set(key, { count: 1, resetAt })
    return {
      allowed: true,
      remaining: Math.max(opts.limit - 1, 0),
      retryAfterSeconds: Math.ceil(opts.windowMs / 1000),
    }
  }

  if (existing.count >= opts.limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    }
  }

  existing.count += 1
  rateLimitStore.set(key, existing)

  return {
    allowed: true,
    remaining: Math.max(opts.limit - existing.count, 0),
    retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
  }
}
