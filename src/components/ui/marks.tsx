import { cn } from "@/lib/utils";

/** The quieter half of a headline — set in grey against the black. */
export function BlueWord({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("text-muted", className)}>{children}</span>;
}

const DOTS = {
  blue: "bg-cobalt",
  green: "bg-ink",
  red: "bg-muted",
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
    blue: "bg-fog text-body",
    green: "bg-line text-ink",
    red: "bg-line-strong/70 text-ink",
    orange: "bg-fog text-ink",
    royal: "bg-ink text-canvas",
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
    green: "bg-ink text-canvas",
    red: "bg-danger-tint text-danger",
    orange: "bg-amber/20 text-ink",
  }[tone];
  return (
    <span
      className={cn(
        "grid size-14 place-items-center rounded-2xl border border-line [&_svg]:size-6",
        style,
        className
      )}
    >
      {children}
    </span>
  );
}
