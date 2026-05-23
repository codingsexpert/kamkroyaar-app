import { compressImage } from "@/lib/server/compression/image-service"
import { getPdfCompressionCapabilities, compressPdf } from "@/lib/server/compression/pdf-service"
import { getRuntimeCompressionCapabilities } from "@/lib/server/compression/config"

export const compressImageNative = compressImage
export const compressPdfNative = compressPdf

export function getCompressionCapabilities() {
  const runtime = getRuntimeCompressionCapabilities()

  return {
    image: {
      engine: "sharp",
      deployable: true,
    },
    pdf: getPdfCompressionCapabilities(),
    runtime,
  }
}
