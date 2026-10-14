import * as React from "react";
import { cn } from "@/lib/utils";

/** White card with a hairline edge. */
export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-2xl border border-line bg-surface p-5", className)} {...props} />;
}

/** Large flat container — hairline border, generous radius. */
export function Panel({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("rounded-[24px] border border-line bg-surface p-5 sm:rounded-4xl sm:px-14 sm:py-12", className)}
      {...props}
    />
  );
}

export function Eyebrow({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-sm font-medium text-primary", className)} {...props} />;
}
