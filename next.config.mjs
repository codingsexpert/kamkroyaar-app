import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

/** @type {import('next').NextConfig} */
const projectRoot = dirname(fileURLToPath(import.meta.url))
const isDev = process.env.NODE_ENV === 'development'

// ── Content Security Policy ────────────────────────────────────────────────
const contentSecurityPolicy = [
  "default-src 'self'",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob:",
  "font-src 'self' data: https://fonts.gstatic.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  // Dev mode needs 'unsafe-eval' for React error overlays & hot reload
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://cdn.jsdelivr.net https://pagead2.googlesyndication.com https://www.googletagservices.com https://www.google.com https://www.gstatic.com https://googleads.g.doubleclick.net`,
  "connect-src 'self' blob: https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://www.google.com https://www.gstatic.com https://region1.google-analytics.com https://vitals.vercel-insights.com https://cdn.jsdelivr.net",
  "worker-src 'self' blob: https://cdn.jsdelivr.net",
  "frame-src 'self' https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://www.google.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(!isDev && process.env.ENABLE_HTTPS === 'true' ? ["upgrade-insecure-requests"] : []),
].join("; ")

// ── Permissions Policy — deny all sensitive browser APIs ──────────────────
const permissionsPolicy = [
  "camera=()",
  "microphone=()",
  "geolocation=()",
  "payment=()",
  "usb=()",
  "magnetometer=()",
  "gyroscope=()",
  "accelerometer=()",
  "fullscreen=(self)",
  "picture-in-picture=()",
].join(", ")

const nextConfig = {
  serverExternalPackages: ['muhammara'],
  allowedDevOrigins: ['192.168.31.108'],

  // Remove "X-Powered-By: Next.js" header — don't reveal tech stack
  poweredByHeader: false,

  // Compress responses
  compress: true,

  // Allow up to 110MB request bodies for PDF upload/compress routes
  experimental: {
    serverActions: {
      bodySizeLimit: '110mb',
    },
  },

  turbopack: {
    root: projectRoot,
  },
  images: {
    unoptimized: true,
  },

  async headers() {
    return [
      {
        // Apply security headers to ALL routes
        source: '/:path*',
        headers: [
          // ── Prevent MIME type sniffing ─────────────────────────────────
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          // ── Prevent clickjacking ───────────────────────────────────────
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          // ── Control referrer information sent to other sites ───────────
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          // ── XSS filter for older browsers ──────────────────────────────
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          // ── Force HTTPS for 1 year (enable in production with HTTPS) ───
          // Uncomment after your SSL cert is confirmed working:
          // {
          //   key: 'Strict-Transport-Security',
          //   value: 'max-age=31536000; includeSubDomains; preload',
          // },
          // ── Block sensitive browser APIs (mic, camera, location etc.) ──
          {
            key: 'Permissions-Policy',
            value: permissionsPolicy,
          },
          // ── Content Security Policy ─────────────────────────────────────
          {
            key: 'Content-Security-Policy',
            value: contentSecurityPolicy,
          },
          // ── Cross-Origin Opener Policy ──────────────────────────────────
          {
            key: 'Cross-Origin-Opener-Policy',
            value: 'same-origin-allow-popups',
          },
          // ── Cross-Origin Resource Policy ────────────────────────────────
          {
            key: 'Cross-Origin-Resource-Policy',
            value: 'cross-origin',
          },
          // ── DNS prefetch control ────────────────────────────────────────
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
        ],
      },
      {
        // No caching for API routes — every request must be fresh
        source: '/api/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-store, no-cache, must-revalidate, proxy-revalidate',
          },
          {
            key: 'Pragma',
            value: 'no-cache',
          },
          {
            key: 'Expires',
            value: '0',
          },
        ],
      },
    ]
  },
}

export default nextConfig
