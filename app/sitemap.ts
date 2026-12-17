import type { MetadataRoute } from "next"
import { seoToolPages, siteUrl } from "@/lib/seo-pages"

const toolPaths = [
  "/merge-pdf",
  "/split-pdf",
  "/organize-pdf",
  "/rotate-pdf",
  "/page-numbers-pdf",
  "/watermark-pdf",
  "/sign-pdf",
  "/protect-pdf",
  "/unlock-pdf",
  "/pdf-to-jpg",
  "/jpg-to-pdf",
  "/pdf-to-word",
  "/convert-image",
  "/image-upscaler",
  "/image-to-text",
  "/passport-photo-maker",
  "/ssc-photo-resizer",
]

const routes = [
  { path: "", priority: 1, changeFrequency: "weekly" as const },
  ...seoToolPages.map((page) => ({
    path: page.slug,
    priority: page.slug.includes("-to-") ? 0.85 : 0.95,
    changeFrequency: "weekly" as const,
  })),
  ...toolPaths.map((path) => ({
    path,
    priority: 0.9,
    changeFrequency: "weekly" as const,
  })),
  { path: "/contact", priority: 0.7, changeFrequency: "monthly" as const },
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
