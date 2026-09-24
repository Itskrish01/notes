import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(
        "h-12 w-full rounded-input border-2 border-line bg-surface px-4 font-sans text-base text-ink placeholder:text-muted",
        "transition-colors focus:bg-canvas focus:outline-none focus-visible:outline-none focus:ring-4 focus:ring-lavender",
        "disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-danger",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "min-h-24 w-full resize-none rounded-input border-2 border-line bg-surface px-4 py-3 font-sans text-base text-ink placeholder:text-muted",
      "focus:outline-none focus-visible:outline-none focus:ring-4 focus:ring-lavender",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label className={cn("mb-2 block text-sm font-medium text-ink", className)} {...props} />
  );
}
