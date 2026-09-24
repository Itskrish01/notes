import { cn } from "@/lib/utils";

const HEIGHTS = [10, 18, 24, 14, 22, 12, 18];

/** Cream pill with pulsing bars — used as an "AI is thinking/saving" indicator. */
export function Waveform({
  active = true,
  bars = 5,
  className,
  barClassName,
  bare = false,
}: {
  active?: boolean;
  bars?: number;
  className?: string;
  barClassName?: string;
  bare?: boolean;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex items-center gap-[3px]",
        !bare && "h-8 rounded-full border-2 border-line bg-surface px-3",
        className
      )}
    >
      {HEIGHTS.slice(0, bars).map((h, i) => (
        <span
          key={i}
          className={cn(
            "w-[3px] origin-center rounded-full bg-current",
            active ? "animate-wave" : "scale-y-50",
            barClassName
          )}
          style={{ height: h * 0.7, animationDelay: `${i * 0.12}s` }}
        />
      ))}
    </span>
  );
}
