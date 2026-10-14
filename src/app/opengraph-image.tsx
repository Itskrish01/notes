import { ImageResponse } from "next/og";
import { OG, OG_SIZE, OgDot, OgLogo, ogFonts } from "@/lib/og";

export const alt = "Notes AI — notes that write back";
export const size = OG_SIZE;
export const contentType = "image/png";

const COLUMNS = [
  { title: "Ideas", dot: OG.cobalt, cards: ["Offline-first sync", "Podcast outline"] },
  { title: "Drafting", dot: OG.amber, cards: ["Q4 product memo", "Onboarding emails"] },
  { title: "Published", dot: OG.mint, cards: ["How we write specs"] },
];

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: OG.canvas,
          fontFamily: "Inter",
          color: OG.ink,
          position: "relative",
        }}
      >
        {/* blue band */}
        <div
          style={{
            display: "flex",
            position: "absolute",
            left: 16,
            right: 16,
            bottom: 16,
            top: 330,
            borderRadius: 44,
            backgroundImage: `linear-gradient(180deg, ${OG.royal} 0%, ${OG.royalSoft} 100%)`,
          }}
        />

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "52px 72px 0" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <OgLogo size={28} />
            <div style={{ display: "flex", fontSize: 76, fontWeight: 600, letterSpacing: -3, lineHeight: 1, marginTop: 40 }}>
              Notes that
            </div>
            <div style={{ display: "flex", fontSize: 76, fontWeight: 600, letterSpacing: -3, lineHeight: 1.05, color: OG.royal }}>
              write back.
            </div>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginTop: 4,
              fontSize: 20,
              fontWeight: 500,
              background: "#fff",
              border: `1px solid ${OG.line}`,
              borderRadius: 999,
              padding: "8px 18px 8px 8px",
            }}
          >
            <div style={{ display: "flex", background: OG.royal, color: "#fff", borderRadius: 999, padding: "4px 12px", fontSize: 16 }}>New</div>
            AI co-writer by Groq
          </div>
        </div>

        {/* product card */}
        <div
          style={{
            display: "flex",
            position: "absolute",
            left: 72,
            right: 72,
            top: 290,
            height: 300,
            background: "rgba(255,255,255,0.7)",
            border: "1px solid rgba(255,255,255,0.8)",
            borderRadius: 28,
            padding: 10,
            boxShadow: "0 24px 60px -24px rgba(2,5,32,0.35)",
          }}
        >
          <div style={{ display: "flex", flex: 1, background: OG.canvas, borderRadius: 20, border: `1px solid ${OG.line}`, padding: 22, gap: 14 }}>
            {COLUMNS.map((col) => (
              <div key={col.title} style={{ display: "flex", flexDirection: "column", flex: 1, background: OG.fog, borderRadius: 16, padding: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 17, fontWeight: 500, padding: "2px 6px 10px" }}>
                  <OgDot color={col.dot} size={8} />
                  {col.title}
                  <div style={{ display: "flex", marginLeft: "auto", fontFamily: "Mono", color: OG.royal, fontSize: 15 }}>{col.cards.length}</div>
                </div>
                {col.cards.map((c) => (
                  <div
                    key={c}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      background: "#fff",
                      border: `1px solid ${OG.line}`,
                      borderRadius: 10,
                      padding: "12px 14px",
                      marginBottom: 8,
                    }}
                  >
                    <div style={{ display: "flex", fontSize: 17, fontWeight: 500 }}>{c}</div>
                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10 }}>
                      <div style={{ display: "flex", fontSize: 13, color: OG.body, background: OG.fog, borderRadius: 999, padding: "2px 10px" }}>
                        note
                      </div>
                      <div style={{ display: "flex", fontFamily: "Mono", fontSize: 12, color: OG.muted }}>2m</div>
                    </div>
                  </div>
                ))}
              </div>
            ))}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                width: 300,
                background: "#fff",
                border: `1px solid ${OG.line}`,
                borderRadius: 16,
                padding: 16,
                boxShadow: "0 12px 32px -12px rgba(20,90,255,0.35)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 16, fontWeight: 600 }}>
                <OgDot color={OG.royal} size={8} /> AI co-writer
              </div>
              <div style={{ display: "flex", gap: 6, marginTop: 12 }}>
                {["Summarize", "Translate"].map((t, i) => (
                  <div
                    key={t}
                    style={{
                      display: "flex",
                      fontSize: 13,
                      fontWeight: 500,
                      borderRadius: 999,
                      padding: "4px 10px",
                      border: `1px solid ${i === 0 ? OG.royal : OG.line}`,
                      color: i === 0 ? OG.royal : OG.body,
                      background: i === 0 ? OG.wash : "#fff",
                    }}
                  >
                    {t}
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", fontSize: 15, lineHeight: 1.45, color: OG.body, marginTop: 12 }}>
                Calm tools work offline, stay quiet, and let you write first.
              </div>
              <div style={{ display: "flex", gap: 6, marginTop: "auto" }}>
                <div style={{ display: "flex", fontSize: 13, fontWeight: 500, color: OG.royal, border: `1px solid ${OG.royal}`, borderRadius: 999, padding: "4px 12px" }}>
                  Replace
                </div>
                <div style={{ display: "flex", fontSize: 13, fontWeight: 500, color: OG.body, background: OG.fog, borderRadius: 999, padding: "4px 12px" }}>
                  Insert below
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() }
  );
}
