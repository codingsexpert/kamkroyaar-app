import { NextResponse } from "next/server"
import { compressImageNative } from "@/lib/server/native-compression"
import { compressionConfig } from "@/lib/server/compression/config"
import { compressionLimits, parseCompressionRequest } from "@/lib/server/compression/request"
import { buildAttachmentDisposition, checkRateLimit } from "@/lib/server/security"

export const runtime = "nodejs"

export async function POST(request: Request) {
  const rateLimit = checkRateLimit(request, {
    namespace: "compress-image",
    limit: compressionConfig.apiRateLimit.imageRequestsPerWindow,
    windowMs: compressionConfig.apiRateLimit.windowMs,
  })

  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many image compression requests. Please try again shortly." },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      }
    )
  }

  try {
    const formData = await request.formData()
    const { file, targetBytes } = parseCompressionRequest(formData, {
      allowedTypes: ["image/jpeg", "image/png", "image/webp"],
      maxFileBytes: compressionLimits.imageUploadBytes,
      maxTargetBytes: compressionLimits.imageTargetBytes,
    })

    const result = await compressImageNative(file, targetBytes)

    return new NextResponse(result.bytes, {
      headers: {
        "Content-Type": result.contentType,
        "Content-Disposition": buildAttachmentDisposition(result.fileName),
        "X-Output-Filename": result.fileName,
        "X-Compression-Engine": result.meta?.engine ?? "unknown",
        "X-Compression-Strategy": result.meta?.strategy ?? "unknown",
        "X-RateLimit-Remaining": String(rateLimit.remaining),
      },
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Image compression failed"
    const status = message === "Image compression failed" ? 500 : 400
    return NextResponse.json({ error: message }, { status })
  }
}
