import { ImageResponse } from "next/og"

export const runtime = "edge"
export const alt = "KamKroYaar"
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = "image/png"

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          background:
            "radial-gradient(circle at top left, rgba(34,197,94,0.18), transparent 32%), linear-gradient(135deg, #fbfbf7 0%, #eef7ef 100%)",
          color: "#162218",
          fontFamily: "sans-serif",
          padding: "56px",
        }}
      >
        <div
          style={{
            display: "flex",
            width: "100%",
            height: "100%",
            borderRadius: "36px",
            border: "1px solid rgba(22, 34, 24, 0.08)",
            background: "rgba(255,255,255,0.8)",
            padding: "48px",
            justifyContent: "space-between",
            alignItems: "stretch",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "68%" }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "14px",
                borderRadius: "999px",
                background: "rgba(34,197,94,0.12)",
                color: "#15803d",
                padding: "12px 20px",
                fontSize: "24px",
                fontWeight: 700,
              }}
            >
              Browser-side file compression
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div style={{ fontSize: "74px", lineHeight: 1, fontWeight: 800 }}>Compress images</div>
              <div
                style={{
                  fontSize: "84px",
                  lineHeight: 0.95,
                  fontWeight: 900,
                  color: "#16a34a",
                }}
              >
                and PDFs
              </div>
              <div style={{ fontSize: "32px", lineHeight: 1.35, color: "#4f5b50", maxWidth: "90%" }}>
                A fast, privacy-first compressor that works directly in your browser.
              </div>
            </div>

            <div style={{ display: "flex", gap: "18px", fontSize: "24px", color: "#4f5b50" }}>
              <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>100% private</div>
              <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>No upload</div>
              <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>JPEG, PNG, WebP, PDF</div>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              width: "28%",
              borderRadius: "28px",
              background: "linear-gradient(180deg, #22c55e 0%, #f59e0b 100%)",
              padding: "24px",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                display: "flex",
                width: "100%",
                height: "100%",
                borderRadius: "22px",
                background: "rgba(255,255,255,0.16)",
                border: "1px solid rgba(255,255,255,0.22)",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontSize: "54px",
                fontWeight: 900,
                textAlign: "center",
                lineHeight: 1.05,
                padding: "20px",
              }}
            >
              KamKro
              <br />
              Yaar
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  )
}
