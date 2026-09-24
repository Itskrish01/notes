import * as React from "react";
import { cn } from "@/lib/utils";

/** Cream content card: flat, 32px radius, 2px ink border. */
export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("rounded-card border-2 border-line bg-surface p-6 sm:p-8", className)}
      {...props}
    />
  );
}

/** Dark "velvet room" — the inverse surface with oversized radius. */
export function Chamber({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-[40px] bg-chamber p-8 text-chamber-ink sm:rounded-chamber sm:p-14",
        className
      )}
      {...props}
    />
  );
}

export function Eyebrow({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn("font-sans text-sm font-medium uppercase tracking-[0.14em] text-muted", className)}
      {...props}
    />
  );
}
