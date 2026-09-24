import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn("size-6", className)} fill="currentColor">
      <rect x="2" y="9" width="3.2" height="6" rx="1.6" />
      <rect x="7.2" y="5" width="3.2" height="14" rx="1.6" />
      <rect x="12.4" y="2" width="3.2" height="20" rx="1.6" />
      <rect x="17.6" y="7" width="3.2" height="10" rx="1.6" />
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
      className={cn("inline-flex items-center gap-2 font-sans text-[19px] font-semibold tracking-tight", className)}
      aria-label="Notes AI home"
    >
      <LogoMark />
      {showWordmark && (
        <span>
          Notes<span className="font-serif text-[22px] font-normal italic"> ai</span>
        </span>
      )}
    </Link>
  );
}
