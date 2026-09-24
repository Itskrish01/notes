"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";
import { useWorkspace } from "@/providers/workspace-provider";
import { STARTER_CREDITS } from "@/lib/firebase/config";
import { cn } from "@/lib/utils";

export function CreditsCard({ onNavigate }: { onNavigate?: () => void }) {
  const { credits } = useWorkspace();
  const value = credits ?? STARTER_CREDITS;
  const pct = Math.max(3, Math.min(100, (value / STARTER_CREDITS) * 100));
  const low = value <= 5;

  return (
    <Link
      href="/dashboard/billing"
      onClick={onNavigate}
      className="block rounded-lg border border-line bg-surface p-3 transition-colors duration-200 hover:bg-hover"
    >
      <div className="flex items-center gap-1.5 text-caption font-medium text-ink/55">
        <Sparkles className="size-3.5 text-primary" /> AI credits
        <span className="ml-auto text-sm font-semibold tabular-nums text-ink">{credits === null ? "—" : value}</span>
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-active">
        <div
          className={cn("h-full rounded-full transition-[width] duration-500", low ? "bg-coral" : "bg-primary")}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className={cn("mt-2 text-caption", low ? "text-danger" : "text-ink/45")}>
        {low ? "Running low — top up" : "Top up credits"}
      </p>
    </Link>
  );
}
