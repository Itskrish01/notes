"use client";

import { useEffect, useRef } from "react";
import hljs from "highlight.js";

interface HighlightedContentProps {
  html: string;
}

export default function HighlightedContent({ html }: HighlightedContentProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Highlight after HTML is injected
    const codeNodes = containerRef.current.querySelectorAll("pre code");
    codeNodes.forEach((node) => {
      const el = node as HTMLElement;
      // Skip if already highlighted (has hljs class or hljs token children)
      const alreadyHighlighted =
        el.classList.contains("hljs") ||
        !!el.querySelector("span[class^='hljs']");
      if (alreadyHighlighted) return;
      try {
        hljs.highlightElement(el);
      } catch (_) {
        // ignore
      }
    });
  }, [html]);

  return <div ref={containerRef} dangerouslySetInnerHTML={{ __html: html }} />;
}
