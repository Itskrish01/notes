import Link from "next/link";
import { cn } from "@/lib/utils";

/** A dog-eared page with a spark — the Notes AI mark. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn("size-6", className)}>
      <path
        d="M5 3.5h9.5L19 8v12.5H5z"
        fill="var(--surface)"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M14.5 3.5V8H19" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M11 11.2c.35 2.3 1.1 3.05 3.4 3.4-2.3.35-3.05 1.1-3.4 3.4-.35-2.3-1.1-3.05-3.4-3.4 2.3-.35 3.05-1.1 3.4-3.4Z" fill="#0075de" />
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
      className={cn("inline-flex items-center gap-2 text-[17px] font-semibold tracking-[-0.01em]", className)}
      aria-label="Notes AI home"
    >
      <LogoMark />
      {showWordmark && <span>Notes AI</span>}
    </Link>
  );
}
