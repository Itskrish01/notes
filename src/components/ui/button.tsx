import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-full font-medium transition-[background-color,color,border-color,box-shadow] duration-200 ease-out disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // Ghost-outline pill in royal blue — the primary action pattern.
        primary:
          "border border-primary bg-surface text-primary shadow-[0_0_4px_-2px_rgba(20,90,255,0.3)] hover:bg-primary-tint hover:shadow-glow",
        // Solid blue — reserved for the single strongest conversion moment.
        solid: "bg-primary text-white shadow-[0_8px_24px_-10px_rgba(20,90,255,0.7)] hover:bg-primary-hover",
        // Frosted pill for secondary actions over washes and gradients.
        frosted: "border border-white/70 bg-white/70 text-ink backdrop-blur-md hover:bg-white dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10",
        tint: "bg-primary-tint text-primary hover:bg-primary/15",
        outline: "border border-line bg-surface text-text shadow-sm hover:border-line-strong hover:bg-hover",
        ghost: "text-text hover:bg-hover",
        muted: "text-muted hover:bg-hover hover:text-text",
        link: "rounded-md px-0 text-primary underline-offset-4 hover:underline",
        danger: "border border-danger/50 bg-surface text-danger hover:bg-danger-tint",
        white: "bg-white text-midnight hover:bg-white/90",
        "outline-white": "border border-white/30 text-white hover:bg-white/10",
      },
      size: {
        xs: "h-7 px-2.5 text-[13px]",
        sm: "h-8 px-3.5 text-sm",
        md: "h-10 px-5 text-sm",
        lg: "h-12 px-7 text-[15px]",
        icon: "size-8",
        "icon-sm": "size-7 [&_svg]:size-[15px]",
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
