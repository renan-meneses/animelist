import { ImageResponse } from "next/og";

export const alt = "Anime List — Anime Release Calendar & Dashboard";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social preview card generated at request time. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #18181b 0%, #2a1023 55%, #1e1b4b 100%)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 28,
          }}
        >
          {/* Logo mark */}
          <div
            style={{
              width: 128,
              height: 128,
              borderRadius: 32,
              background: "linear-gradient(135deg, #FB7185, #F43F5E 55%, #8B5CF6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: 76,
                height: 56,
                borderRadius: 16,
                background: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  width: 0,
                  height: 0,
                  borderTop: "14px solid transparent",
                  borderBottom: "14px solid transparent",
                  borderLeft: "24px solid #E11D48",
                  marginLeft: 6,
                }}
              />
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                fontSize: 84,
                fontWeight: 800,
                color: "#fafafa",
                letterSpacing: -2,
              }}
            >
              <span>Anime</span>
              <span style={{ color: "#fb7185", marginLeft: 18 }}>List</span>
            </div>
            <div style={{ fontSize: 32, color: "#a1a1aa", marginTop: 8 }}>
              Anime Release Calendar &amp; Dashboard
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: 56,
            display: "flex",
            gap: 16,
          }}
        >
          {["Weekly schedule", "Exact air times", "Official streams"].map((chip) => (
            <div
              key={chip}
              style={{
                display: "flex",
                padding: "12px 28px",
                borderRadius: 999,
                border: "1px solid rgba(255,255,255,.15)",
                background: "rgba(255,255,255,.06)",
                color: "#d4d4d8",
                fontSize: 26,
              }}
            >
              {chip}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
