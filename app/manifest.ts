import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PixlExpert Compressor",
    short_name: "PixlExpert",
    description:
      "Compress images and PDFs in your browser with a fast, privacy-first workflow.",
    start_url: "/",
    display: "standalone",
    background_color: "#f9f8f3",
    theme_color: "#22c55e",
    lang: "en",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/icon-light-32x32.png",
        sizes: "32x32",
        type: "image/png",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  }
}
