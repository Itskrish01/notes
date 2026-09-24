import "server-only";
import { cache } from "react";
import sanitizeHtml from "sanitize-html";
import { countWhere, getDocument } from "./firebase/server";
import { countWords, htmlToText, makeExcerpt } from "./text";

export interface PublicNote {
  id: string;
  title: string;
  html: string;
  excerpt: string;
  authorName: string;
  wordCount: number;
  createdAt: number;
  updatedAt: number;
  likes: number;
  dislikes: number;
}

/** Only the node set our editor produces is allowed through. */
export function sanitizeNoteHtml(html: string) {
  return sanitizeHtml(html, {
    allowedTags: [
      "p", "br", "h1", "h2", "h3", "strong", "b", "em", "i", "u", "s", "mark", "code", "pre",
      "blockquote", "ul", "ol", "li", "a", "hr", "span", "div", "label", "input",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      code: ["class"],
      span: ["data-type", "data-latex", "class"],
      div: ["data-type", "data-latex"],
      ul: ["data-type"],
      li: ["data-type", "data-checked"],
      input: ["type", "checked", "disabled"],
      ol: ["start"],
    },
    allowedClasses: {
      code: [/^language-/],
      span: [/^hljs/],
    },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer nofollow", target: "_blank" }),
      input: (tagName, attribs) => ({
        tagName: attribs.type === "checkbox" ? "input" : "span",
        attribs: attribs.type === "checkbox"
          ? { type: "checkbox", disabled: "disabled", ...(attribs.checked !== undefined ? { checked: "checked" } : {}) }
          : {},
      }),
    },
  });
}

/** Reads a public note without credentials — the security rules only allow it when isPublic is true. */
export const getPublicNote = cache(async (id: string): Promise<PublicNote | null> => {
  if (!/^[A-Za-z0-9_-]{6,64}$/.test(id)) return null;
  const doc = await getDocument(`notes/${id}`, null).catch(() => null);
  if (!doc || doc.data.isPublic !== true) return null;
  const d = doc.data as Record<string, unknown>;
  const content = String(d.content ?? "");
  const [likes, dislikes] = await Promise.all([
    countWhere(`notes/${id}`, "reactions", "type", "like"),
    countWhere(`notes/${id}`, "reactions", "type", "dislike"),
  ]);
  return {
    likes,
    dislikes,
    id,
    title: String(d.title || "Untitled"),
    html: sanitizeNoteHtml(content),
    excerpt: String(d.excerpt || makeExcerpt(content, 180)),
    authorName: String(d.authorName || "Anonymous"),
    wordCount: Number(d.wordCount) || countWords(htmlToText(content)),
    createdAt: new Date(String(d.createdAt ?? doc.createTime)).getTime(),
    updatedAt: new Date(String(d.updatedAt ?? doc.updateTime)).getTime(),
  };
});
