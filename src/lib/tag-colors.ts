const COLORS = ["blue", "yellow", "pink", "green", "purple", "orange", "red", "brown", "gray"] as const;

/** Stable Notion-style colour for a tag, derived from its id. */
export function tagColor(id: string): string {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return `tag-${COLORS[h % COLORS.length]}`;
}
