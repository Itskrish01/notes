import { cn } from "@/lib/utils";

/** Hand-drawn lavender underline for editorial emphasis. */
export function Squiggle({
  children,
  className,
  color = "var(--lavender-deep)",
}: {
  children: React.ReactNode;
  className?: string;
  color?: string;
}) {
  return (
    <span className={cn("relative inline-block whitespace-nowrap", className)}>
      <span className="relative z-10">{children}</span>
      <svg
        aria-hidden
        viewBox="0 0 300 24"
        preserveAspectRatio="none"
        className="absolute -bottom-[0.12em] left-0 z-0 h-[0.28em] w-full"
      >
        <path
          d="M3 15 C 40 5, 70 21, 110 12 S 180 4, 215 14 S 270 20, 297 9"
          fill="none"
          stroke={color}
          strokeWidth="7"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
