import { NextResponse } from "next/server"
import { getCompressionCapabilities } from "@/lib/server/native-compression"

export const runtime = "nodejs"

export async function GET() {
  const capabilities = getCompressionCapabilities()

  return NextResponse.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    service: "kamkroyaar",
    version: 1,
    capabilities,
  })
}
