import { NextRequest, NextResponse } from "next/server"
import fs from "fs"
import path from "path"
import os from "os"
import { execFile } from "child_process"
import { promisify } from "util"
import { checkRateLimit, getClientIp } from "@/lib/server/rate-limiter"
import { validatePdfUpload, validatePassword, sanitizeFilename } from "@/lib/server/validate-upload"

const execFileAsync = promisify(execFile)

export async function POST(req: NextRequest) {
  // ── 1. Rate Limiting ───────────────────────────────────────────────────────
  const ip = getClientIp(req)
  const rl = checkRateLimit(ip, "protect-pdf", { limit: 15, windowMs: 60_000 })

  if (!rl.success) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a minute before trying again." },
      {
        status: 429,
        headers: {
          "Retry-After": String(Math.ceil((rl.resetAt - Date.now()) / 1000)),
          "X-RateLimit-Limit": String(rl.limit),
          "X-RateLimit-Remaining": "0",
        },
      }
    )
  }

  try {
    const formData = await req.formData()
    const file = formData.get("file") as File | null
    const userPassword = (formData.get("userPassword") as string) || ""
    const ownerPassword = (formData.get("ownerPassword") as string) || userPassword

    // ── 2. Input Validation ────────────────────────────────────────────────────
    if (!file) {
      return NextResponse.json({ error: "PDF file is required." }, { status: 400 })
    }

    const fileValidation = await validatePdfUpload(file)
    if (!fileValidation.ok) {
      return NextResponse.json({ error: fileValidation.error }, { status: 400 })
    }

    const passwordValidation = validatePassword(userPassword)
    if (!passwordValidation.ok) {
      return NextResponse.json({ error: passwordValidation.error }, { status: 400 })
    }

    // Cap owner password length too
    const safeOwnerPassword = ownerPassword.substring(0, 128)

    // ── 3. Safe Filename (prevent path traversal in Content-Disposition) ───────
    const safeFilename = sanitizeFilename(file.name).replace(/\.pdf$/i, "_protected.pdf")

    // ── 4. Process ─────────────────────────────────────────────────────────────
    const tmpDir = os.tmpdir()
    const randomId = `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
    const inputPath = path.join(tmpDir, `input_${randomId}.pdf`)
    const outputPath = path.join(tmpDir, `protected_${randomId}.pdf`)
    const scriptPath = path.join(process.cwd(), "lib/server/pdf-security-node.js")

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    await fs.promises.writeFile(inputPath, buffer)

    try {
      await execFileAsync(
        process.execPath,
        [scriptPath, "encrypt", inputPath, outputPath, userPassword, safeOwnerPassword],
        {
          timeout: 30_000,
          // Use a clean env — only inherit PATH from parent process
          env: { ...process.env, PATH: process.env.PATH ?? "" },
        }
      )

      const outputBuffer = await fs.promises.readFile(outputPath)

      await Promise.all([
        fs.promises.unlink(inputPath).catch(() => {}),
        fs.promises.unlink(outputPath).catch(() => {}),
      ])

      return new NextResponse(outputBuffer, {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${safeFilename}"`,
          "Cache-Control": "no-store, no-cache, must-revalidate",
          "X-Content-Type-Options": "nosniff",
        },
      })
    } catch {
      // Log minimal info — never log passwords or file paths to external services
      console.error("[protect-pdf] Encryption subprocess failed")
      await Promise.all([
        fs.promises.unlink(inputPath).catch(() => {}),
        fs.promises.unlink(outputPath).catch(() => {}),
      ])
      return NextResponse.json(
        { error: "Failed to encrypt PDF file. Please check the password and try again." },
        { status: 500 }
      )
    }
  } catch {
    console.error("[protect-pdf] Unexpected error in POST handler")
    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    )
  }
}
