import type { Metadata } from "next"
import { SeoToolPageView } from "@/components/seo-tool-page"
import { getSeoToolPage, siteUrl } from "@/lib/seo-pages"

const page = getSeoToolPage("/compress-image-to-100kb")!

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
  keywords: page.keywords,
  alternates: {
    canonical: page.slug,
  },
  openGraph: {
    title: page.title,
    description: page.description,
    url: `${siteUrl}${page.slug}`,
    type: "website",
  },
}

export default function CompressImageTo100KbPage() {
  return <SeoToolPageView page={page} />
}
