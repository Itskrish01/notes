"use client";

import Link from "next/link";
import { useWorkspace } from "@/providers/workspace-provider";
import { STARTER_CREDITS } from "@/lib/firebase/config";
import { cn } from "@/lib/utils";

export function CreditsCard({ onNavigate }: { onNavigate?: () => void }) {
  const { credits } = useWorkspace();
  const value = credits ?? STARTER_CREDITS;
  const pct = Math.max(4, Math.min(100, (value / STARTER_CREDITS) * 100));
  const low = value <= 5;

  return (
    <Link
      href="/dashboard/billing"
      onClick={onNavigate}
      className="group block rounded-[24px] bg-forest p-4 text-cream transition-transform hover:-translate-y-0.5"
    >
      <div className="flex items-center justify-between">
        <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-cream/60">AI credits</p>
        <span className={cn("size-2.5 rounded-full", low ? "bg-ember animate-pulse" : "bg-lavender")} />
      </div>
      <p className="mt-1 font-serif text-[40px] leading-none tracking-[-0.02em]">
        {credits === null ? "—" : value}
      </p>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-cream/15">
        <div className="h-full rounded-full bg-lavender transition-[width] duration-500" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-2.5 text-[13px] text-cream/70 group-hover:text-cream">
        {low ? "Running low — top up →" : "Top up credits →"}
      </p>
    </Link>
  );
}
