const ENTITIES: Record<string, string> = {
  "&nbsp;": " ",
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&#x27;": "'",
};

/** Cheap HTML → plain text, safe to run on server and client. */
export function htmlToText(html: string): string {
  if (!html) return "";
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, "")
    .replace(/<span[^>]*data-latex="([^"]*)"[^>]*>[\s\S]*?<\/span>/gi, " $1 ")
    .replace(/<\/(p|div|h[1-6]|li|blockquote|pre|tr)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&[#\w]+;/g, (e) => ENTITIES[e] ?? " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();
}

export function makeExcerpt(html: string, length = 240): string {
  const text = htmlToText(html).replace(/\s+/g, " ");
  return text.length > length ? `${text.slice(0, length).trimEnd()}…` : text;
}

export function countWords(text: string): number {
  const matches = text.trim().match(/\S+/g);
  return matches ? matches.length : 0;
}

export function readingTime(words: number): string {
  const minutes = Math.max(1, Math.round(words / 220));
  return `${minutes} min read`;
}

function escapeMd(text: string) {
  return text.replace(/ /g, " ");
}

/** Lightweight HTML → Markdown for exports. Handles the editor's node set. */
export function htmlToMarkdown(html: string): string {
  let md = html;
  md = md.replace(/<pre[^>]*><code[^>]*?(?:class="language-(\w+)")?[^>]*>([\s\S]*?)<\/code><\/pre>/gi,
    (_, lang, code) => `\n\`\`\`${lang ?? ""}\n${decode(code.replace(/<[^>]+>/g, ""))}\n\`\`\`\n`);
  md = md.replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, "\n# $1\n");
  md = md.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, "\n## $1\n");
  md = md.replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, "\n### $1\n");
  md = md.replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi, (_, inner) =>
    `\n${htmlToMarkdown(inner).split("\n").filter(Boolean).map((l) => `> ${l}`).join("\n")}\n`);
  md = md.replace(/<li[^>]*data-checked="(true|false)"[^>]*>([\s\S]*?)<\/li>/gi,
    (_, checked, inner) => `- [${checked === "true" ? "x" : " "}] ${stripBlocks(inner)}\n`);
  md = md.replace(/<ol[^>]*>([\s\S]*?)<\/ol>/gi, (_, inner) => {
    let i = 0;
    return `\n${inner.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_m: string, li: string) => `${++i}. ${stripBlocks(li)}\n`)}`;
  });
  md = md.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_, inner) => `- ${stripBlocks(inner)}\n`);
  md = md.replace(/<\/?(ul|ol)[^>]*>/gi, "\n");
  md = md.replace(/<span[^>]*data-type="inline-math"[^>]*data-latex="([^"]*)"[^>]*>[\s\S]*?<\/span>/gi, "$$$1$$");
  md = md.replace(/<div[^>]*data-type="block-math"[^>]*data-latex="([^"]*)"[^>]*>[\s\S]*?<\/div>/gi, "\n$$$$\n$1\n$$$$\n");
  md = md.replace(/<(strong|b)>([\s\S]*?)<\/\1>/gi, "**$2**");
  md = md.replace(/<(em|i)>([\s\S]*?)<\/\1>/gi, "_$2_");
  md = md.replace(/<s>([\s\S]*?)<\/s>/gi, "~~$1~~");
  md = md.replace(/<code>([\s\S]*?)<\/code>/gi, "`$1`");
  md = md.replace(/<a[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, "[$2]($1)");
  md = md.replace(/<hr\s*\/?>/gi, "\n---\n");
  md = md.replace(/<br\s*\/?>/gi, "  \n");
  md = md.replace(/<\/p>/gi, "\n\n");
  md = md.replace(/<[^>]+>/g, "");
  return escapeMd(decode(md)).replace(/\n{3,}/g, "\n\n").trim() + "\n";
}

function stripBlocks(html: string) {
  return html.replace(/<\/?(p|div|label|input)[^>]*>/gi, "").trim();
}

function decode(text: string) {
  return text.replace(/&[#\w]+;/g, (e) => ENTITIES[e] ?? e);
}

export function slugify(text: string) {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "note"
  );
}

export function downloadFile(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
