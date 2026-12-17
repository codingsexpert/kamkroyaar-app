export type SeoToolPage = {
  slug: string
  title: string
  description: string
  h1: string
  intro: string
  tool: "image" | "pdf"
  keywords: string[]
  highlights: string[]
  faqs: Array<{
    question: string
    answer: string
  }>
}

export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL && process.env.NEXT_PUBLIC_SITE_URL.startsWith("http")
    ? process.env.NEXT_PUBLIC_SITE_URL
    : "https://pixlexpert.com"
).replace(/\/+$/, "")

const baseSeoToolPages: SeoToolPage[] = [
  {
    slug: "/image-compressor",
    title: "Image Compressor Online - Compress JPG, PNG and WebP | PixlExpert",
    description:
      "Compress images online with PixlExpert. Reduce JPG, PNG and WebP file size to a custom KB or MB target with a fast, privacy-first workflow.",
    h1: "Image Compressor Online",
    intro:
      "Compress JPG, PNG and WebP images to a custom target size. Choose KB or MB, upload your image, and download a smaller file in seconds.",
    tool: "image",
    keywords: [
      "image compressor",
      "compress image online",
      "jpg compressor",
      "png compressor",
      "webp compressor",
      "reduce image size",
    ],
    highlights: ["JPG, PNG and WebP support", "Custom KB or MB target", "Fast mobile-friendly compression"],
    faqs: [
      {
        question: "Can I compress an image to a custom size?",
        answer: "Yes. Type your target number, choose KB or MB, and PixlExpert will keep the output under that limit.",
      },
      {
        question: "Which image formats are supported?",
        answer: "PixlExpert supports JPG, PNG and WebP images up to 10MB per file.",
      },
    ],
  },
  {
    slug: "/pdf-compressor",
    title: "PDF Compressor Online - Compress PDF File Size | PixlExpert",
    description:
      "Compress PDF files online with PixlExpert. Reduce PDF size to a custom KB or MB target with fast processing and simple downloads.",
    h1: "PDF Compressor Online",
    intro:
      "Reduce PDF file size for forms, assignments, documents and uploads. Set the target size, compress, and download the result.",
    tool: "pdf",
    keywords: ["pdf compressor", "compress pdf online", "reduce pdf size", "pdf size reducer", "compress pdf to mb"],
    highlights: ["PDF files up to 100MB", "Custom target size", "Works on mobile and desktop"],
    faqs: [
      {
        question: "Can I compress a PDF to a selected size?",
        answer: "Yes. Enter the target size in KB or MB and PixlExpert will return a PDF under that selected limit when possible.",
      },
      {
        question: "Why do some PDFs compress more than others?",
        answer: "Scanned or image-heavy PDFs usually compress more. Text-only PDFs may already be optimized and can have less room to shrink.",
      },
    ],
  },
  {
    slug: "/compress-image-to-100kb",
    title: "Compress Image to 100KB Online | PixlExpert",
    description:
      "Compress an image to 100KB online. Upload JPG, PNG or WebP files and reduce image size quickly for forms, websites and sharing.",
    h1: "Compress Image to 100KB",
    intro:
      "Need a 100KB image for an online form or upload limit? Use the image compressor below and set the target size to 100 KB.",
    tool: "image",
    keywords: ["compress image to 100kb", "image compressor 100kb", "reduce image size to 100kb"],
    highlights: ["Set target to 100 KB", "Good for forms and profile uploads", "No extra app install needed"],
    faqs: [
      {
        question: "How do I compress an image to 100KB?",
        answer: "Upload your image, type 100, select KB, and start compression. The output will stay under the selected size.",
      },
      {
        question: "Will the image quality change?",
        answer: "Yes, some quality reduction is normal when shrinking to a strict size such as 100KB.",
      },
    ],
  },
  {
    slug: "/compress-pdf-to-1mb",
    title: "Compress PDF to 1MB Online | PixlExpert",
    description:
      "Compress PDF to 10MB online with PixlExpert. Reduce document size for upload limits, email attachments and online forms.",
    h1: "Compress PDF to 10MB",
    intro:
      "Upload your PDF, type 1, choose MB, and compress the file for common upload limits without a complicated workflow.",
    tool: "pdf",
    keywords: ["compress pdf to 1mb", "pdf compressor 1mb", "reduce pdf to 1mb", "compress pdf under 1mb"],
    highlights: ["Target 1 MB output", "Useful for forms and email", "Supports PDFs up to 100MB"],
    faqs: [
      {
        question: "How do I compress a PDF to 1MB?",
        answer: "Upload the PDF, enter 1 as the target size, select MB, and start compression.",
      },
      {
        question: "Can every PDF become 1MB?",
        answer: "Most scanned PDFs can be reduced a lot, but some documents may not reach 1MB without heavy quality loss.",
      },
    ],
  },
]

export const imageTargetSizes = ["50kb", "100kb", "200kb", "500kb", "1mb", "2mb", "5mb"]
export const pdfTargetSizes = ["500kb", "1mb", "2mb", "5mb", "10mb", "20mb", "50mb"]

function formatTargetSize(target: string) {
  return target.toUpperCase()
}

function buildImageTargetPage(target: string): SeoToolPage {
  const label = formatTargetSize(target)

  return {
    slug: `/compress-image-to-${target}`,
    title: `Compress Image to ${label} Online | PixlExpert`,
    description: `Compress an image to ${label} online. Reduce JPG, PNG and WebP file size quickly for forms, websites and sharing.`,
    h1: `Compress Image to ${label}`,
    intro: `Upload a JPG, PNG or WebP image and set the target size to ${label}. PixlExpert keeps the workflow fast and simple on mobile and desktop.`,
    tool: "image",
    keywords: [
      `compress image to ${target}`,
      `image compressor ${target}`,
      `reduce image size to ${target}`,
      `jpg compressor ${target}`,
    ],
    highlights: [`Target ${label} output`, "JPG, PNG and WebP support", "Fast custom-size compression"],
    faqs: [
      {
        question: `How do I compress an image to ${label}?`,
        answer: `Upload your image, type ${target.replace(/[a-z]/g, "")}, select ${target.includes("kb") ? "KB" : "MB"}, and start compression.`,
      },
      {
        question: `Will the image stay under ${label}?`,
        answer: `PixlExpert aims to keep the compressed image under the selected ${label} target while keeping the process fast.`,
      },
    ],
  }
}

function buildPdfTargetPage(target: string): SeoToolPage {
  const label = formatTargetSize(target)

  return {
    slug: `/compress-pdf-to-${target}`,
    title: `Compress PDF to ${label} Online | PixlExpert`,
    description: `Compress PDF to ${label} online. Reduce document size for upload limits, email attachments, applications and online forms.`,
    h1: `Compress PDF to ${label}`,
    intro: `Upload your PDF, set the target size to ${label}, and download a smaller file for forms, assignments, email and document uploads.`,
    tool: "pdf",
    keywords: [
      `compress pdf to ${target}`,
      `pdf compressor ${target}`,
      `reduce pdf to ${target}`,
      `compress pdf under ${target}`,
    ],
    highlights: [`Target ${label} output`, "PDF files up to 100MB", "Works on mobile and desktop"],
    faqs: [
      {
        question: `How do I compress a PDF to ${label}?`,
        answer: `Upload your PDF, type ${target.replace(/[a-z]/g, "")}, select ${target.includes("kb") ? "KB" : "MB"}, and start compression.`,
      },
      {
        question: `Can every PDF become ${label}?`,
        answer: `Many scanned or image-heavy PDFs can shrink a lot, but some already-optimized PDFs may not reach ${label} without heavy quality loss.`,
      },
    ],
  }
}

const generatedTargetPages = [
  ...imageTargetSizes.map(buildImageTargetPage),
  ...pdfTargetSizes.map(buildPdfTargetPage),
].filter((page) => !baseSeoToolPages.some((basePage) => basePage.slug === page.slug))

export const seoToolPages: SeoToolPage[] = [...baseSeoToolPages, ...generatedTargetPages]

export function getSeoToolPage(slug: string) {
  return seoToolPages.find((page) => page.slug === slug)
}
