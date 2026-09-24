"use client";

import { useEffect, useRef } from "react";
import katex from "katex";

/** Renders the editor's math nodes (data-latex) inside server-rendered HTML. */
export function NoteBody({ html, className }: { html: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelectorAll<HTMLElement>("[data-latex]").forEach((el) => {
      const latex = el.getAttribute("data-latex") ?? "";
      katex.render(latex, el, {
        throwOnError: false,
        displayMode: el.getAttribute("data-type") === "block-math",
      });
    });
  }, [html]);
  return <div ref={ref} className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
