import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 select-none items-center justify-center gap-1.5 whitespace-nowrap font-medium transition-colors duration-200 ease-out disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // The single filled, chromatic action per screen.
        primary: "bg-primary text-white hover:bg-primary-hover",
        // Lower-commitment companion to primary.
        tint: "bg-primary-tint text-primary hover:bg-primary/15",
        // Hairline button on white/warm surfaces (app UI).
        outline: "border border-line-strong bg-surface text-ink/90 hover:bg-hover",
        ghost: "text-ink/90 hover:bg-hover",
        muted: "text-ink/55 hover:bg-hover hover:text-ink",
        link: "px-0 text-primary underline-offset-4 hover:underline",
        danger: "border border-danger/40 text-danger hover:bg-danger-tint",
        // For use on accent / midnight panels.
        white: "bg-white text-black hover:bg-white/90",
        "outline-white": "border border-white/40 text-white hover:bg-white/10",
      },
      size: {
        xs: "h-7 rounded-md px-2 text-[13px]",
        sm: "h-8 rounded-lg px-3 text-sm",
        md: "h-9 rounded-lg px-4 text-sm",
        lg: "h-11 rounded-lg px-5 text-[15px]",
        icon: "size-8 rounded-md",
        "icon-sm": "size-7 rounded-md [&_svg]:size-[15px]",
      },
    },
    defaultVariants: { variant: "outline", size: "md" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, type, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : (type ?? "button")}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { buttonVariants };
