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
      className="block rounded-2xl border border-line bg-canvas p-3.5 shadow-sm transition-[border-color,box-shadow] duration-200 hover:border-primary/40 hover:shadow-glow"
    >
      <div className="flex items-center gap-1.5 text-caption font-medium text-body">
        <Sparkles className="size-3.5 text-primary" /> AI credits
        <span className="ml-auto font-mono text-[15px] font-medium text-ink">{credits === null ? "—" : value}</span>
      </div>
      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-fog">
        <div
          className={cn("h-full rounded-full transition-[width] duration-500", low ? "bg-coral" : "bg-primary")}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className={cn("mt-2 text-caption", low ? "text-danger" : "text-primary")}>
        {low ? "Running low — top up →" : "Top up credits →"}
      </p>
    </Link>
  );
}
