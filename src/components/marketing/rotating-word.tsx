"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/** Cycles through phrases with a soft vertical slide; width settles on the longest. */
export function RotatingWord({ words, interval = 2600, className }: { words: string[]; interval?: number; className?: string }) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % words.length), interval);
    return () => clearInterval(t);
  }, [words.length, interval]);

  return (
    <span className={cn("relative inline-grid max-w-full justify-items-center overflow-hidden align-bottom", className)}>
      {words.map((w, i) => (
        <span
          key={w}
          aria-hidden={i !== index}
          className={cn(
            "col-start-1 row-start-1 self-start text-balance pb-[0.12em] sm:whitespace-nowrap text-primary transition-[transform,opacity,filter] duration-500 ease-out",
            i === index
              ? "translate-y-0 opacity-100 blur-0"
              : i === (index - 1 + words.length) % words.length
                ? "-translate-y-[70%] opacity-0 blur-[2px]"
                : "translate-y-[70%] opacity-0 blur-[2px]"
          )}
        >
          {w}
        </span>
      ))}
    </span>
  );
}
