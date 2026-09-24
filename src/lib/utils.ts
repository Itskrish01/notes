import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";
import { format, formatDistanceToNowStrict, isToday, isYesterday } from "date-fns";

// Teach tailwind-merge our custom type scale so `text-caption` isn't mistaken for a colour.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["caption", "display-lg", "display", "display-sm", "heading", "heading-sm"],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getInitials(name?: string | null) {
  if (!name) return "·";
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((n) => n[0])
      .join("")
      .toUpperCase() || "·"
  );
}

export function formatDate(value: number | Date | string) {
  return format(new Date(value), "MMM d, yyyy");
}

/** "Just now", "12 min ago", "Yesterday", "Mar 4" … */
export function relativeTime(value: number) {
  const date = new Date(value);
  const diff = Date.now() - date.getTime();
  if (diff < 45_000) return "Just now";
  if (isToday(date)) return `${formatDistanceToNowStrict(date)} ago`;
  if (isYesterday(date)) return "Yesterday";
  if (diff < 6 * 86_400_000) return format(date, "EEEE");
  if (date.getFullYear() === new Date().getFullYear()) return format(date, "MMM d");
  return format(date, "MMM d, yyyy");
}

export function greeting(date = new Date()) {
  const h = date.getHours();
  if (h < 5) return "Burning the midnight oil";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export function firstName(name?: string | null) {
  return name?.trim().split(/\s+/)[0] ?? "";
}

export const isMac = () =>
  typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
