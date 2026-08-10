import { NextResponse } from "next/server"

export const runtime = "nodejs"

const DEST_EMAIL = "mukeshcodingsexpert@gmail.com"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, email, phone, subject, message } = body

    if (!name || !email || !message) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Send payload to FormSubmit service targeting mukeshcodingsexpert@gmail.com
    const response = await fetch(`https://formsubmit.co/ajax/${DEST_EMAIL}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        _subject: `New PixlExpert Contact: ${subject || "General Inquiry"}`,
        Name: name,
        Email: email,
        Phone: phone || "Not provided",
        Subject: subject || "N/A",
        Message: message,
        _template: "table",
        _captcha: "false",
      }),
    })

    if (!response.ok) {
      const errText = await response.text()
      console.error("[contact-api] Delivery failed:", errText)
      return NextResponse.json({ error: "Failed to send email message" }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: "Email sent successfully" })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error"
    console.error("[contact-api] Exception:", message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
