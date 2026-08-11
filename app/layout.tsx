import Script from 'next/script'
import type { Metadata, Viewport } from 'next'
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { ThemeProvider } from '@/components/theme-provider'
import { LiquidGlassBackground } from '@/components/liquid-glass-background'
import './globals.css'

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
  weight: ['300', '400', '500', '600', '700', '800'],
})

const mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
})

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL && process.env.NEXT_PUBLIC_SITE_URL.startsWith('http')
    ? process.env.NEXT_PUBLIC_SITE_URL
    : 'http://localhost:3000'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: 'PixlExpert',
  title: {
    default: 'PixlExpert - 100% Free Online PDF & Image Tools | 100% Private In-Browser',
    template: '%s | PixlExpert',
  },
  description: '100% Free Online PDF & Image tools. Compress JPG/PNG to 100KB, SSC Photo & Sign Resizer (20-50KB), Passport White BG remover, Merge PDF, Split PDF & Sign PDF 100% client-side.',
  keywords: [
    'image compressor',
    'pdf compressor',
    'compress image to 100kb',
    'compress pdf to 1mb',
    'ssc photo resizer',
    'ssc signature resizer',
    'passport photo white background remover',
    'white background photo editor',
    'merge pdf free',
    'split pdf online',
    'sign pdf online',
    'watermark pdf',
    'jpg to pdf converter',
    'pdf to jpg converter',
    'free online pdf tools',
    'in-browser privacy-first pdf tools',
  ],
  authors: [{ name: 'PixlExpert' }],
  creator: 'PixlExpert',
  alternates: {
    canonical: siteUrl,
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icon-light-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: '/apple-icon.png',
  },
  manifest: '/manifest.webmanifest',
  openGraph: {
    title: 'PixlExpert - 100% Free Online PDF & Image Tools',
    description: 'Compress images and PDFs with a fast, privacy-first workflow and custom size targets.',
    type: 'website',
    locale: 'en_IN',
    siteName: 'PixlExpert',
    url: siteUrl,
    images: [
      {
        url: `${siteUrl}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: 'PixlExpert free online pdf & image tools',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PixlExpert - 100% Free Online PDF & Image Tools',
    description: 'Compress images and PDFs directly in your browser with a fast, privacy-first workflow.',
    images: [`${siteUrl}/twitter-image`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  other: {
    'google-adsense-account': 'ca-pub-8888109959356207',
  },
  category: 'technology',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#22c55e' },
    { media: '(prefers-color-scheme: dark)', color: '#16a34a' },
  ],
}

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'PixlExpert',
  alternateName: 'PixlExpert Free Online PDF & Image Tools',
  url: siteUrl,
  potentialAction: {
    '@type': 'SearchAction',
    target: `${siteUrl}/?s={search_term_string}`,
    'query-input': 'required name=search_term_string',
  },
}

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'PixlExpert',
  url: siteUrl,
  logo: `${siteUrl}/icon.svg`,
  sameAs: [
    'https://linkedin.com',
    'https://github.com',
    'https://twitter.com',
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim() || 'ca-pub-8888109959356207'
  const enableVercelAnalytics = process.env.NEXT_PUBLIC_SITE_URL?.includes('pixlexpert.com') ?? false

  return (
    <html lang="en" suppressHydrationWarning className={`${jakarta.variable} ${mono.variable} font-sans overflow-x-hidden`}>
      <body className={`${jakarta.className} font-sans antialiased bg-background overflow-x-hidden min-h-screen`}>
        <Script
          id="website-jsonld"
          type="application/ld+json"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <Script
          id="organization-jsonld"
          type="application/ld+json"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        {adsenseClient ? (
          <Script
            id="adsense-script"
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        ) : null}

        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <LiquidGlassBackground />
          {children}
        </ThemeProvider>
        {process.env.NODE_ENV === 'production' && enableVercelAnalytics ? <Analytics /> : null}
      </body>
    </html>
  )
}
