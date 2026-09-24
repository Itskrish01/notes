import * as React from "react";
import { cn } from "@/lib/utils";

/** White card on the warm canvas — hairline border, 12px corners, no shadow. */
export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-xl border border-line bg-surface p-6", className)} {...props} />;
}

export function Eyebrow({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-sm font-medium text-muted", className)} {...props} />;
}
