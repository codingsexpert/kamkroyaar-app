import { NextResponse } from "next/server"
import { getCompressionCapabilities } from "@/lib/server/native-compression"

export const runtime = "nodejs"

export async function GET() {
  return NextResponse.json(getCompressionCapabilities())
}
