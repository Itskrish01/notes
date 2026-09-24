import { ImageResponse } from "next/og";
import { getPublicNote } from "@/lib/public-note";
import { readingTime } from "@/lib/text";
import { OG_SIZE, OgFace, OgLogo, ogFonts } from "@/lib/og";

export const alt = "A note published with Notes AI";
export const size = OG_SIZE;
export const contentType = "image/png";
export const revalidate = 3600;

const ACCENTS = ["#ffb110", "#f64932", "#62aef0", "#02093a"];

export default async function NoteOgImage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const note = await getPublicNote(id);
  const title = note?.title ?? "A note on Notes AI";
  const excerpt = note?.excerpt ?? "Write it down. Let AI polish it.";
  const accent = ACCENTS[(id.charCodeAt(0) || 0) % ACCENTS.length];
  const clipped = title.length > 90 ? `${title.slice(0, 88).trimEnd()}…` : title;
  const fontSize = clipped.length > 55 ? 60 : 76;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#f6f5f4", fontFamily: "Inter", padding: 40 }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            background: "#fff",
            border: "1px solid rgba(0,0,0,0.08)",
            borderRadius: 20,
            padding: "52px 60px",
            justifyContent: "space-between",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", position: "absolute", top: 0, left: 0, right: 0, height: 14, background: accent, borderRadius: "20px 20px 0 0" }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <OgLogo size={26} />
            <div style={{ display: "flex", marginRight: -8 }}>
              <OgFace variant={1} size={52} />
              <OgFace variant={2} size={52} />
              <OgFace variant={4} size={52} />
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize, fontWeight: 700, letterSpacing: -3, lineHeight: 1.05, color: "#000" }}>{clipped}</div>
            <div style={{ display: "flex", fontFamily: "Serif", fontSize: 28, lineHeight: 1.45, color: "#615d59", marginTop: 24, maxHeight: 82, overflow: "hidden" }}>
              {excerpt.length > 140 ? `${excerpt.slice(0, 138).trimEnd()}…` : excerpt}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 24, color: "#615d59", fontWeight: 500 }}>
            <div style={{ display: "flex", color: "#000" }}>{note?.authorName ?? "Notes AI"}</div>
            {note && <div style={{ display: "flex" }}>· {readingTime(note.wordCount)}</div>}
            <div style={{ display: "flex", marginLeft: "auto", fontSize: 20, color: "#0075de", background: "#e6f3fe", borderRadius: 8, padding: "8px 16px" }}>
              Read on Notes AI
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() }
  );
}
