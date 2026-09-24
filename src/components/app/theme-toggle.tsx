"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

const OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

export function ThemeSegmented({ className, tone = "default" }: { className?: string; tone?: "default" | "chamber" }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      className={cn(
        "inline-flex rounded-full p-1",
        tone === "chamber" ? "bg-chamber-ink/10" : "border-2 border-line bg-surface",
        className
      )}
    >
      {OPTIONS.map(({ value, label, icon: Icon }) => {
        const active = mounted && theme === value;
        return (
          <button
            key={value}
            role="radio"
            aria-checked={active}
            aria-label={label}
            onClick={() => setTheme(value)}
            className={cn(
              "flex h-8 items-center gap-1.5 rounded-full px-3 text-sm font-medium transition-colors",
              active
                ? "bg-lavender text-vast"
                : tone === "chamber"
                  ? "text-chamber-ink/60 hover:text-chamber-ink"
                  : "text-muted hover:text-ink"
            )}
          >
            <Icon className="size-4" />
            <span className={tone === "chamber" ? "sr-only" : ""}>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
