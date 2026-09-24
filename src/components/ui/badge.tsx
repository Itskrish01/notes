import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 whitespace-nowrap font-sans text-[13px] font-medium leading-none [&_svg]:size-3.5",
  {
    variants: {
      variant: {
        forest: "rounded-full bg-forest px-3 py-1.5 text-cream",
        lavender: "rounded-full border-2 border-vast bg-lavender px-3 py-1 text-vast",
        outline: "rounded-full border-2 border-line px-3 py-1 text-ink",
        soft: "rounded-full bg-sunken px-3 py-1.5 text-ink border border-stone",
        square: "rounded-[8px] bg-ink px-2.5 py-1.5 text-canvas",
        "outline-cream": "rounded-full border border-cream/70 px-3 py-1.5 text-cream",
        ember: "rounded-full bg-ember px-3 py-1.5 text-vast",
      },
    },
    defaultVariants: { variant: "soft" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { badgeVariants };
