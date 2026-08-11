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

    const requestOrigin = request.headers.get("origin") || "http://localhost:3000"

    // Send payload to FormSubmit service targeting mukeshcodingsexpert@gmail.com
    const response = await fetch(`https://formsubmit.co/ajax/${DEST_EMAIL}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Origin: requestOrigin,
        Referer: `${requestOrigin}/contact`,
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

    const responseText = await response.text()
    let data: any = {}
    try {
      data = JSON.parse(responseText)
    } catch {
      data = {}
    }

    if (!response.ok || data.success === "false" || data.success === false) {
      console.error("[contact-api] Delivery failed:", responseText)

      // If FormSubmit requires first-time email activation
      if (data.message && data.message.includes("Activation")) {
        return NextResponse.json(
          {
            error:
              "FormSubmit activation required: Please check inbox of mukeshcodingsexpert@gmail.com and click 'Activate Form' link.",
          },
          { status: 400 }
        )
      }

      return NextResponse.json(
        { error: data.message || "Failed to send email message. Please try again." },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true, message: "Email sent successfully" })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error"
    console.error("[contact-api] Exception:", message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
