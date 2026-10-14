const FALLBACK_URL = "https://n0tez.vercel.app";

/** Accepts "example.com", " https://example.com/ ", '"https://…"' etc. */
function normalizeUrl(raw: string | undefined): string {
  const value = (raw ?? "").trim().replace(/^["']|["']$/g, "").replace(/\/+$/, "");
  if (!value) return FALLBACK_URL;
  const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    return new URL(withProtocol).origin;
  } catch {
    return FALLBACK_URL;
  }
}

export const siteConfig = {
  name: "Notes AI",
  description:
    "A calm, fast notebook with an AI co-writer. Summarize, translate, expand and polish your notes — synced everywhere, even offline.",
  url: normalizeUrl(process.env.NEXT_PUBLIC_SITE_URL),
};
