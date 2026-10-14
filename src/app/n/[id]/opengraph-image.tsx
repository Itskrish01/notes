import { ImageResponse } from "next/og";
import { getPublicNote } from "@/lib/public-note";
import { readingTime } from "@/lib/text";
import { OG, OG_SIZE, OgDot, OgLogo, ogFonts } from "@/lib/og";

export const alt = "A note published with Notes AI";
export const size = OG_SIZE;
export const contentType = "image/png";
export const revalidate = 3600;

export default async function NoteOgImage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const note = await getPublicNote(id);
  const title = note?.title ?? "A note on Notes AI";
  const excerpt = note?.excerpt ?? "Notes that write back.";
  const clipped = title.length > 90 ? `${title.slice(0, 88).trimEnd()}…` : title;
  const fontSize = clipped.length > 55 ? 58 : 72;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          backgroundImage: `linear-gradient(180deg, ${OG.royal} 0%, ${OG.royalSoft} 100%)`,
          fontFamily: "Inter",
          padding: 36,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            background: OG.canvas,
            borderRadius: 32,
            padding: "48px 60px",
            justifyContent: "space-between",
            boxShadow: "0 24px 60px -24px rgba(2,5,32,0.4)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <OgLogo size={26} />
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                fontSize: 18,
                fontWeight: 500,
                color: OG.ink,
                border: `1px solid ${OG.line}`,
                background: "#fff",
                borderRadius: 999,
                padding: "8px 16px",
              }}
            >
              <OgDot color={OG.mint} size={8} /> Published note
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize, fontWeight: 600, letterSpacing: -2.6, lineHeight: 1.05, color: OG.ink }}>
              {clipped}
            </div>
            <div style={{ display: "flex", fontSize: 26, lineHeight: 1.45, color: OG.body, marginTop: 22, maxHeight: 76, overflow: "hidden" }}>
              {excerpt.length > 140 ? `${excerpt.slice(0, 138).trimEnd()}…` : excerpt}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 22, color: OG.muted, fontWeight: 500 }}>
            <div style={{ display: "flex", color: OG.ink }}>{note?.authorName ?? "Notes AI"}</div>
            {note && (
              <div style={{ display: "flex", fontFamily: "Mono", fontSize: 18, background: OG.fog, borderRadius: 999, padding: "4px 12px" }}>
                {readingTime(note.wordCount)}
              </div>
            )}
            <div
              style={{
                display: "flex",
                marginLeft: "auto",
                fontSize: 20,
                color: OG.royal,
                border: `1px solid ${OG.royal}`,
                borderRadius: 999,
                padding: "8px 20px",
              }}
            >
              Read on Notes AI →
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() }
  );
}
