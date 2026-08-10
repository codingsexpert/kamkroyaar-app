import { NextResponse } from "next/server"
import { compressPdfNative } from "@/lib/server/native-compression"
import { compressionConfig } from "@/lib/server/compression/config"
import { compressionLimits, parseCompressionRequest } from "@/lib/server/compression/request"
import { buildAttachmentDisposition, checkRateLimit } from "@/lib/server/security"

export const runtime = "nodejs"
export const maxDuration = 300
// Allow up to 110 MB body — covers our 100 MB PDF limit + multipart overhead
export const dynamic = "force-dynamic"

export async function POST(request: Request) {
  const rateLimit = checkRateLimit(request, {
    namespace: "compress-pdf",
    limit: compressionConfig.apiRateLimit.pdfRequestsPerWindow,
    windowMs: compressionConfig.apiRateLimit.windowMs,
  })

  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many PDF compression requests. Please try again shortly." },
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
      allowedTypes: ["application/pdf"],
      allowedExtensions: [".pdf"],
      maxFileBytes: compressionLimits.pdfUploadBytes,
      maxTargetBytes: compressionLimits.pdfTargetBytes,
    })

    const result = await compressPdfNative(file, targetBytes)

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
    const message = error instanceof Error ? error.message : "PDF compression failed"
    const status = message === "PDF compression failed" ? 500 : 400
    return NextResponse.json({ error: message }, { status })
  }
}
