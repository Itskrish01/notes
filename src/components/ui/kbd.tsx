import { cn } from "@/lib/utils";

export function Kbd({ className, ...props }: React.HTMLAttributes<HTMLElement>) {
  return (
    <kbd
      className={cn(
        "inline-flex h-6 min-w-6 items-center justify-center rounded-[7px] border border-current/25 px-1.5 font-sans text-[12px] font-medium opacity-70",
        className
      )}
      {...props}
    />
  );
}
