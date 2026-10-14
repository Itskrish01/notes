import * as React from "react";
import { cn } from "@/lib/utils";

/** White card with a hairline edge and the soft single-layer shadow. */
export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-2xl border border-line bg-surface p-5 shadow-sm", className)} {...props} />;
}

/** Large floating container — 40px radius with the layered shadow stack. */
export function Panel({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("rounded-[28px] bg-surface p-6 shadow-card sm:rounded-4xl sm:px-14 sm:py-12", className)}
      {...props}
    />
  );
}

export function Eyebrow({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-sm font-medium text-primary", className)} {...props} />;
}
