import Link from "next/link";
import { cn } from "@/lib/utils";

/** Rounded royal-blue badge with a white dog-eared page and spark. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("size-7", className)}>
      <rect width="32" height="32" rx="9" fill="#145aff" />
      <path d="M9.5 7h8.6l4.4 4.4V25H9.5z" fill="#fff" />
      <path d="M18.1 7v4.4h4.4z" fill="#b6cbfd" />
      <path
        d="M15.8 13.6c.4 2.6 1.2 3.4 3.8 3.8-2.6.4-3.4 1.2-3.8 3.8-.4-2.6-1.2-3.4-3.8-3.8 2.6-.4 3.4-1.2 3.8-3.8z"
        fill="#145aff"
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
