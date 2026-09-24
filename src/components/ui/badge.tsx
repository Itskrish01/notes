import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 whitespace-nowrap rounded-full font-medium leading-none [&_svg]:size-3.5",
  {
    variants: {
      variant: {
        soft: "bg-active text-ink/80",
        tint: "bg-primary-tint text-primary",
        outline: "border border-line-strong text-ink/80",
        peach: "bg-peach text-black",
        marigold: "bg-marigold text-black",
        coral: "bg-coral text-white",
        sky: "bg-sky text-black",
        midnight: "bg-midnight text-white",
        "outline-white": "border border-white/40 text-white",
      },
      size: {
        sm: "px-2 py-1 text-caption",
        md: "px-3 py-1.5 text-[13px]",
      },
    },
    defaultVariants: { variant: "soft", size: "md" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, size, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant, size }), className)} {...props} />;
}
