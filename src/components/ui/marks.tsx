import { cn } from "@/lib/utils";

/** The single word of colour in a headline. */
export function BlueWord({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("text-primary", className)}>{children}</span>;
}

const DOTS = {
  blue: "bg-cobalt",
  green: "bg-mint",
  red: "bg-coral",
  orange: "bg-amber",
  royal: "bg-royal",
} as const;

export type DotTone = keyof typeof DOTS;

/** 6px status dot — pipeline column / state indicator. */
export function StatusDot({ tone = "blue", className }: { tone?: DotTone; className?: string }) {
  return <span aria-hidden className={cn("inline-block size-1.5 shrink-0 rounded-full", DOTS[tone], className)} />;
}

/** Small initials avatar used inside product-UI vignettes. */
export function MiniAvatar({
  initials,
  tone = "blue",
  className,
}: {
  initials: string;
  tone?: DotTone;
  className?: string;
}) {
  const bg = {
    blue: "bg-cobalt/15 text-cobalt",
    green: "bg-mint/15 text-[#0f9d24]",
    red: "bg-coral/15 text-coral",
    orange: "bg-amber/20 text-[#c46a12]",
    royal: "bg-royal/12 text-royal",
  }[tone];
  return (
    <span
      aria-hidden
      className={cn("grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-semibold", bg, className)}
    >
      {initials}
    </span>
  );
}

/** Rounded icon tile used to head empty, error and status screens. */
export function IconTile({
  children,
  tone = "royal",
  className,
}: {
  children: React.ReactNode;
  tone?: "royal" | "green" | "red" | "orange";
  className?: string;
}) {
  const style = {
    royal: "bg-primary-tint text-primary",
    green: "bg-mint/15 text-[#0f9d24]",
    red: "bg-danger-tint text-danger",
    orange: "bg-amber/20 text-[#c46a12]",
  }[tone];
  return (
    <span
      className={cn(
        "grid size-14 place-items-center rounded-2xl border border-line shadow-card [&_svg]:size-6",
        style,
        className
      )}
    >
      {children}
    </span>
  );
}
