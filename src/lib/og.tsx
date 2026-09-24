import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const OG_SIZE = { width: 1200, height: 630 };

export async function ogFonts() {
  const dir = join(process.cwd(), "src/assets/fonts");
  const [medium, bold, serif] = await Promise.all([
    readFile(join(dir, "Inter-Medium.woff")),
    readFile(join(dir, "Inter-Bold.woff")),
    readFile(join(dir, "SourceSerif4-Regular.woff")),
  ]);
  return [
    { name: "Inter", data: medium, weight: 500 as const, style: "normal" as const },
    { name: "Inter", data: bold, weight: 700 as const, style: "normal" as const },
    { name: "Serif", data: serif, weight: 400 as const, style: "normal" as const },
  ];
}

const RING = ["#097fe8", "#f64932", "#ffb110", "#62aef0"];
const HAIR = [
  "M9 15c0-6 4-9 9-9s9 3 9 9c-2-3-5-4-9-4s-7 1-9 4Z",
  "M8 17c0-7 4-11 10-11 5 0 10 3 10 10l-3-3-4 2-3-3-4 3-3-2Z",
  "M14 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0Z",
  "M8 16c1-6 5-9 10-9 6 0 9 4 10 9-3-1-5-4-6-6-3 3-8 5-14 6Z",
  "M7 21c0-9 5-14 11-14s11 5 11 14c-1-5-3-8-5-9-2 2-10 2-12 0-2 1-4 4-5 9Z",
];

/** Same character marks as the site, flattened for Satori. */
export function OgFace({ variant, size = 64 }: { variant: number; size?: number }) {
  return (
    <div
      style={{
        display: "flex",
        width: size,
        height: size,
        borderRadius: size,
        background: "#fff",
        border: `3px solid ${RING[variant % RING.length]}`,
        alignItems: "center",
        justifyContent: "center",
        marginLeft: -8,
      }}
    >
      <svg width={size * 0.8} height={size * 0.8} viewBox="0 0 36 36">
        <circle cx="18" cy="18" r="11" fill="#fff" stroke="#111" strokeWidth="1.6" />
        <path d={HAIR[variant % HAIR.length]} fill="#111" />
        <circle cx="14.5" cy="17.5" r="1.3" fill="#111" />
        <circle cx="21.5" cy="17.5" r="1.3" fill="#111" />
        <path d="M14 22c2 2 6 2 8 0" stroke="#111" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export function OgLogo({ size = 30 }: { size?: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <svg width={size * 1.25} height={size * 1.25} viewBox="0 0 512 512">
        <rect width="512" height="512" rx="116" fill="#000" />
        <path d="M142 92h160l68 68v260H142z" fill="#fff" />
        <path d="M302 92v68h68z" fill="#d9d7d3" />
        <path
          d="M246 214c6.6 43.6 20.4 57.4 64 64-43.6 6.6-57.4 20.4-64 64-6.6-43.6-20.4-57.4-64-64 43.6-6.6 57.4-20.4 64-64z"
          fill="#0075de"
        />
      </svg>
      <div style={{ display: "flex", fontSize: size, fontWeight: 700, letterSpacing: -0.5 }}>Notes AI</div>
    </div>
  );
}
