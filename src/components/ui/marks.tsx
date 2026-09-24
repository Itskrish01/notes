import { cn } from "@/lib/utils";

/** Hero highlight pill — wraps a single verb inside a headline. */
export function HighlightPill({
  children,
  className,
  tone = "peach",
}: {
  children: React.ReactNode;
  className?: string;
  tone?: "peach" | "marigold" | "coral" | "sky";
}) {
  const tones = {
    peach: "bg-peach text-black",
    marigold: "bg-marigold text-black",
    coral: "bg-coral text-white",
    sky: "bg-sky text-black",
  };
  return (
    <span
      className={cn(
        "inline-block rounded-full px-[0.28em] pb-[0.06em] leading-[1.05] [box-decoration-break:clone]",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

const RING = ["#097fe8", "#f64932", "#ffb110", "#62aef0"];

/** Flat illustrated faces in coloured rings — purely decorative punctuation. */
export function CharacterMark({
  variant = 0,
  size = 44,
  className,
  style,
}: {
  variant?: number;
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const v = ((variant % 7) + 7) % 7;
  const ring = RING[v % RING.length];
  const hair = [
    <path key="h" d="M9 15c0-6 4-9 9-9s9 3 9 9c-2-3-5-4-9-4s-7 1-9 4Z" fill="#111" />,
    <path key="h" d="M8 17c0-7 4-11 10-11 5 0 10 3 10 10l-3-3-4 2-3-3-4 3-3-2Z" fill="#111" />,
    <circle key="h" cx="18" cy="7" r="4" fill="#111" />,
    <path key="h" d="M8 16c1-6 5-9 10-9 6 0 9 4 10 9-3-1-5-4-6-6-3 3-8 5-14 6Z" fill="#111" />,
    <path key="h" d="M10 12c2-4 5-5 8-5s6 1 8 5" stroke="#111" strokeWidth="2.4" fill="none" strokeLinecap="round" />,
    <path key="h" d="M7 21c0-9 5-14 11-14s11 5 11 14c-1-5-3-8-5-9-2 2-10 2-12 0-2 1-4 4-5 9Z" fill="#111" />,
    <path key="h" d="M11 9l3 3 4-5 4 5 3-3" stroke="#111" strokeWidth="2" fill="none" strokeLinejoin="round" />,
  ][v];
  const mouth = [
    "M14 22c2 2 6 2 8 0",
    "M15 22h6",
    "M14 21c2 3 6 3 8 0",
    "M15 22c1.5 1 4.5 1 6 0",
    "M14 22c2 2.5 6 2.5 8 0",
    "M16 22.5c1 .7 3 .7 4 0",
    "M14 21.5c2 2 6 2 8 0",
  ][v];
  return (
    <span
      aria-hidden
      className={cn("inline-grid shrink-0 place-items-center rounded-full bg-white", className)}
      style={{ width: size, height: size, boxShadow: `0 0 0 2px ${ring}`, ...style }}
    >
      <svg viewBox="0 0 36 36" width={size * 0.82} height={size * 0.82}>
        <circle cx="18" cy="18" r="11" fill="#fff" stroke="#111" strokeWidth="1.6" />
        {hair}
        <circle cx="14.5" cy="17.5" r="1.3" fill="#111" />
        <circle cx="21.5" cy="17.5" r="1.3" fill="#111" />
        <path d={mouth} stroke="#111" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export function CharacterRow({ count = 7, size = 44, className }: { count?: number; size?: number; className?: string }) {
  return (
    <div className={cn("flex items-center justify-center", className)}>
      {Array.from({ length: count }).map((_, i) => (
        <CharacterMark
          key={i}
          variant={i}
          size={size}
          className="-ml-1.5 animate-pop first:ml-0"
          style={{ animationDelay: `${i * 60}ms` }}
        />
      ))}
    </div>
  );
}

/** Hand-drawn doodles: sparkle, squiggle, arrow. */
export function Doodle({
  kind,
  className,
  color = "currentColor",
}: {
  kind: "sparkle" | "squiggle" | "arrow" | "flower";
  className?: string;
  color?: string;
}) {
  const paths = {
    sparkle: <path d="M12 2c.6 4.8 2.2 6.4 7 7-4.8.6-6.4 2.2-7 7-.6-4.8-2.2-6.4-7-7 4.8-.6 6.4-2.2 7-7Z" fill={color} />,
    squiggle: (
      <path d="M2 14c3-6 5-6 7 0s4 6 7 0 5-6 6-2" stroke={color} strokeWidth="2" fill="none" strokeLinecap="round" />
    ),
    arrow: (
      <path d="M3 18c6-1 11-5 15-12m0 0-5 1m5-1 1 5" stroke={color} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    ),
    flower: (
      <g fill={color}>
        {[0, 72, 144, 216, 288].map((r) => (
          <ellipse key={r} cx="12" cy="6.5" rx="3" ry="4.5" transform={`rotate(${r} 12 12)`} />
        ))}
        <circle cx="12" cy="12" r="2.6" fill="#fff" />
      </g>
    ),
  };
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={cn("size-6", className)}>
      {paths[kind]}
    </svg>
  );
}
