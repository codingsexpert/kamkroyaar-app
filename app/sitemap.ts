import type { MetadataRoute } from "next"
import { seoToolPages } from "@/lib/seo-pages"

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL && process.env.NEXT_PUBLIC_SITE_URL.startsWith("http")
    ? process.env.NEXT_PUBLIC_SITE_URL
    : "http://localhost:3000"

const routes = [
  { path: "", priority: 1, changeFrequency: "weekly" as const },
  ...seoToolPages.map((page) => ({
    path: page.slug,
    priority: page.slug.includes("-to-") ? 0.85 : 0.95,
    changeFrequency: "weekly" as const,
  })),
  { path: "/privacy", priority: 0.7, changeFrequency: "monthly" as const },
  { path: "/terms", priority: 0.7, changeFrequency: "monthly" as const },
]

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()

  return routes.map((route) => ({
    url: `${siteUrl}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }))
}
