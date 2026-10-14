import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const OG_SIZE = { width: 1200, height: 630 };

export const OG = {
  canvas: "#fcfcfc",
  wash: "#f0f4fe",
  ink: "#020520",
  body: "#374151",
  muted: "#6b7280",
  line: "#e2e8f0",
  fog: "#f1f5f9",
  royal: "#145aff",
  royalSoft: "#6d97ff",
  mint: "#16ca2e",
  amber: "#ffa64d",
  coral: "#f26052",
  cobalt: "#3b82f6",
};

export async function ogFonts() {
  const dir = join(process.cwd(), "src/assets/fonts");
  const [medium, semibold, mono] = await Promise.all([
    readFile(join(dir, "Inter-Medium.woff")),
    readFile(join(dir, "Inter-SemiBold.woff")),
    readFile(join(dir, "RobotoMono-Medium.woff")),
  ]);
  return [
    { name: "Inter", data: medium, weight: 500 as const, style: "normal" as const },
    { name: "Inter", data: semibold, weight: 600 as const, style: "normal" as const },
    { name: "Mono", data: mono, weight: 500 as const, style: "normal" as const },
  ];
}

export function OgLogo({ size = 30, light = false }: { size?: number; light?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <svg width={size * 1.25} height={size * 1.25} viewBox="0 0 32 32">
        <rect width="32" height="32" rx="9" fill={light ? "#fff" : OG.royal} />
        <path d="M9.5 7h8.6l4.4 4.4V25H9.5z" fill={light ? OG.royal : "#fff"} />
        <path d="M18.1 7v4.4h4.4z" fill="#b6cbfd" />
        <path
          d="M15.8 13.6c.4 2.6 1.2 3.4 3.8 3.8-2.6.4-3.4 1.2-3.8 3.8-.4-2.6-1.2-3.4-3.8-3.8 2.6-.4 3.4-1.2 3.8-3.8z"
          fill={light ? "#fff" : OG.royal}
        />
      </svg>
      <div style={{ display: "flex", fontSize: size, fontWeight: 600, letterSpacing: -0.6, color: light ? "#fff" : OG.ink }}>
        notes ai
      </div>
    </div>
  );
}

export function OgDot({ color, size = 10 }: { color: string; size?: number }) {
  return <div style={{ display: "flex", width: size, height: size, borderRadius: size, background: color }} />;
}
