import type { Metadata, Viewport } from 'next'
import { Analytics } from '@vercel/analytics/next'
import Script from 'next/script'
import { ThemeProvider } from '@/components/theme-provider'
import './globals.css'

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL && process.env.NEXT_PUBLIC_SITE_URL.startsWith('http')
    ? process.env.NEXT_PUBLIC_SITE_URL
    : 'http://localhost:3000'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: 'KamKroYaar',
  title: 'KamKroYaar - Image and PDF Compressor',
  description: 'Compress images and PDFs online with a fast, privacy-first workflow. Reduce file size right in your browser.',
  keywords: ['image compressor', 'pdf compressor', 'file size reducer', 'compress images', 'compress pdf', 'online compressor', 'free file compressor'],
  authors: [{ name: 'KamKroYaar' }],
  creator: 'KamKroYaar',
  alternates: {
    canonical: '/',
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
    title: 'KamKroYaar - Image and PDF Compressor',
    description: 'Compress images and PDFs with a fast, privacy-first workflow directly in your browser.',
    type: 'website',
    locale: 'en_IN',
    siteName: 'KamKroYaar',
    url: '/',
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'KamKroYaar social preview',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'KamKroYaar - Image and PDF Compressor',
    description: 'Compress images and PDFs directly in your browser with a fast, privacy-first workflow.',
    images: ['/twitter-image'],
  },
  robots: {
    index: true,
    follow: true,
  },
  category: 'technology',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#22c55e' },
    { media: '(prefers-color-scheme: dark)', color: '#16a34a' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim()

  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased bg-background">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
        {adsenseClient ? (
          <Script
            id="adsense-script"
            async
            strategy="afterInteractive"
            crossOrigin="anonymous"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`}
          />
        ) : null}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
