import Link from "next/link";
import { cn } from "@/lib/utils";

/** Rounded ink badge with a dog-eared page and spark; inverts in dark mode. */
export function LogoMark({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  const bg = inverted ? "#ffffff" : "var(--ink)";
  const fg = inverted ? "#0a0a0a" : "var(--canvas)";
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("size-7", className)}>
      <rect width="32" height="32" rx="9" fill={bg} />
      <path d="M9.5 7h8.6l4.4 4.4V25H9.5z" fill={fg} />
      <path d="M18.1 7v4.4h4.4z" fill="var(--muted)" />
      <path
        d="M15.8 13.6c.4 2.6 1.2 3.4 3.8 3.8-2.6.4-3.4 1.2-3.8 3.8-.4-2.6-1.2-3.4-3.8-3.8 2.6-.4 3.4-1.2 3.8-3.8z"
        fill={bg}
      />
    </svg>
  );
}

export function Logo({
  href = "/",
  className,
  showWordmark = true,
}: {
  href?: string;
  className?: string;
  showWordmark?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn("inline-flex items-center gap-2 text-[17px] font-semibold tracking-[-0.02em] text-ink", className)}
      aria-label="Notes AI home"
    >
      <LogoMark />
      {showWordmark && <span>notes ai</span>}
    </Link>
  );
}
