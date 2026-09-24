import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap font-sans font-medium transition-[background-color,color,transform,border-color] duration-150 active:translate-y-px disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-[18px] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // The one clickable thing on any page.
        primary:
          "border-2 border-vast bg-lavender text-vast hover:bg-lavender-deep",
        secondary:
          "border-2 border-line bg-surface text-ink hover:bg-sunken",
        dark: "border-2 border-line bg-ink text-canvas hover:opacity-90",
        forest: "border-2 border-forest bg-forest text-cream hover:opacity-90",
        ghost: "text-ink hover:bg-sunken",
        link: "px-0 text-ink underline-offset-4 decoration-2 hover:underline",
        danger:
          "border-2 border-danger bg-transparent text-danger hover:bg-danger hover:text-canvas",
        // For use inside dark chambers
        cream: "border-2 border-cream bg-cream text-vast hover:bg-lavender",
        "outline-cream":
          "border-2 border-cream/80 bg-transparent text-cream hover:bg-cream hover:text-vast",
        "ghost-cream": "text-cream/80 hover:bg-cream/10 hover:text-cream",
      },
      size: {
        sm: "h-9 rounded-btn px-3 text-sm",
        md: "h-11 rounded-btn px-5 text-[15px]",
        lg: "h-14 rounded-btn px-6 text-base",
        icon: "size-10 rounded-btn",
        "icon-sm": "size-8 rounded-[10px] [&_svg]:size-4",
        pill: "h-10 rounded-full px-4 text-sm",
      },
    },
    defaultVariants: { variant: "secondary", size: "md" },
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
