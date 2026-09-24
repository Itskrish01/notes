import { ImageResponse } from "next/og";
import { OG_SIZE, OgFace, OgLogo, ogFonts } from "@/lib/og";

export const alt = "Notes AI — write it down, let AI polish it";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#f6f5f4",
          fontFamily: "Inter",
          color: "#000",
          padding: "64px 72px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "space-between" }}>
          <OgLogo />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 84, fontWeight: 700, letterSpacing: -4, lineHeight: 1 }}>
              Write it down.
            </div>
            <div style={{ display: "flex", alignItems: "center", fontSize: 84, fontWeight: 700, letterSpacing: -4, lineHeight: 1, marginTop: 10 }}>
              Let AI
              <div style={{ display: "flex", background: "#f6d5b8", borderRadius: 999, padding: "0 26px 8px", margin: "0 18px" }}>
                polish
              </div>
              it.
            </div>
            <div style={{ display: "flex", fontFamily: "Serif", fontSize: 30, color: "#615d59", marginTop: 30, maxWidth: 620, lineHeight: 1.4 }}>
              A warm notebook with an AI co-writer.
            </div>
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            {["Summarize", "Translate", "Fix grammar", "Key points"].map((t, i) => (
              <div
                key={t}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  fontSize: 22,
                  fontWeight: 500,
                  background: "#fff",
                  border: "1px solid rgba(0,0,0,0.08)",
                  borderRadius: 999,
                  padding: "10px 20px",
                }}
              >
                <div style={{ display: "flex", width: 12, height: 12, borderRadius: 12, background: ["#ffb110", "#f64932", "#62aef0", "#02093a"][i] }} />
                {t}
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", alignSelf: "center", gap: 26 }}>
        <div style={{ display: "flex", marginLeft: 8 }}>
          {[0, 1, 2, 3, 4].map((v) => (
            <OgFace key={v} variant={v} size={58} />
          ))}
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: 330,
            background: "#ffb110",
            borderRadius: 16,
            padding: 22,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              background: "#fff",
              borderRadius: 12,
              padding: 22,
              boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
            }}
          >
            <div style={{ display: "flex", fontSize: 26, fontWeight: 700, letterSpacing: -0.8, lineHeight: 1.15 }}>
              Field notes on slow software
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
              <div style={{ display: "flex", fontSize: 16, background: "#d3e5ef", color: "#183347", borderRadius: 4, padding: "2px 8px" }}>research</div>
              <div style={{ display: "flex", fontSize: 16, background: "#f5e0e9", color: "#4c2337", borderRadius: 4, padding: "2px 8px" }}>product</div>
            </div>
            <div style={{ display: "flex", fontSize: 17, color: "#615d59", marginTop: 14, lineHeight: 1.45 }}>
              The best tools feel like paper: they wait for you.
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 18 }}>
              <div style={{ display: "flex", fontSize: 15, fontWeight: 500, color: "#fff", background: "#0075de", borderRadius: 8, padding: "6px 12px" }}>Replace</div>
              <div style={{ display: "flex", fontSize: 15, fontWeight: 500, color: "#0075de", background: "#e6f3fe", borderRadius: 8, padding: "6px 12px" }}>Insert below</div>
            </div>
          </div>
        </div>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() }
  );
}
