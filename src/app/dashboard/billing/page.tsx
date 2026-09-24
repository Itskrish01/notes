"use client";

import { useEffect, useState } from "react";
import { collection, onSnapshot, orderBy, query, Timestamp } from "firebase/firestore";
import { ArrowUpRight, Receipt, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useWorkspace } from "@/providers/workspace-provider";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Waveform } from "@/components/ui/waveform";
import { getDb } from "@/lib/firebase/db";
import { authedFetch } from "@/lib/firebase/auth";
import { CREDIT_PACKAGES, type CreditPackage } from "@/lib/credits";
import { cn, formatDate } from "@/lib/utils";
import type { Payment } from "@/lib/types";

export default function BillingPage() {
  const { credits, user } = useWorkspace();
  const [payments, setPayments] = useState<Payment[] | null>(null);
  const [buying, setBuying] = useState<CreditPackage | null>(null);

  useEffect(() => {
    const q = query(collection(getDb(), "users", user.uid, "payments"), orderBy("createdAt", "desc"));
    return onSnapshot(
      q,
      (snap) =>
        setPayments(
          snap.docs.map((d) => {
            const data = d.data({ serverTimestamps: "estimate" });
            return {
              id: d.id,
              amount: Number(data.amount ?? 0),
              credits: Number(data.credits ?? 0),
              status: String(data.status ?? "succeeded"),
              createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : Date.now(),
            };
          })
        ),
      () => setPayments([])
    );
  }, [user.uid]);

  async function buy(pkg: CreditPackage) {
    setBuying(pkg);
    try {
      const res = await authedFetch("/api/payments/create-checkout", {
        method: "POST",
        body: JSON.stringify({ packageType: pkg }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Checkout failed");
      window.location.href = data.approveUrl;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Checkout failed");
      setBuying(null);
    }
  }

  const used = Math.max(0, 50 + (payments ?? []).reduce((s, p) => s + p.credits, 0) - (credits ?? 50));

  return (
    <div className="mx-auto max-w-[1100px] px-4 pb-24 pt-6 sm:px-8 lg:pt-10">
      <p className="text-sm font-medium uppercase tracking-[0.14em] text-muted">Billing</p>
      <h1 className="mt-3 font-serif text-heading-lg">Credits.</h1>

      <div className="mt-10 grid gap-4 md:grid-cols-[1.3fr_1fr]">
        <div className="flex flex-col justify-between gap-10 rounded-[48px] bg-chamber p-8 text-chamber-ink sm:p-10">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium uppercase tracking-[0.14em] opacity-60">Available</p>
            <Waveform className="border-chamber-ink bg-chamber text-chamber-ink" bars={5} active={false} />
          </div>
          <div>
            <p className="font-serif text-[120px] leading-[0.8] tracking-[-0.04em] sm:text-[150px]">{credits ?? "—"}</p>
            <p className="mt-4 text-[17px] opacity-70">AI credits · one per action</p>
          </div>
        </div>
        <div className="grid gap-4">
          <div className="rounded-card border-2 border-line bg-surface p-7">
            <p className="text-[15px] text-muted">Actions used so far</p>
            <p className="mt-2 font-serif text-[56px] leading-none">{used}</p>
          </div>
          <div className="rounded-card bg-forest p-7 text-cream">
            <Sparkles className="size-6" />
            <p className="mt-6 text-[17px] leading-snug">
              Every account starts with 50 free credits. Credits never expire.
            </p>
          </div>
        </div>
      </div>

      <h2 className="mt-16 font-serif text-[40px] leading-none tracking-[-0.02em]">Top up</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {(Object.keys(CREDIT_PACKAGES) as CreditPackage[]).map((key) => {
          const p = CREDIT_PACKAGES[key];
          const featured = key === "MEDIUM";
          return (
            <div
              key={key}
              className={cn(
                "flex flex-col rounded-card border-2 p-7",
                featured ? "border-vast bg-lavender text-vast" : "border-line bg-surface"
              )}
            >
              <div className="flex items-center justify-between">
                <p className="text-[18px] font-semibold">{p.label}</p>
                {featured && <span className="rounded-full bg-vast px-3 py-1 text-xs font-medium text-cream">Popular</span>}
              </div>
              <p className="mt-1 text-sm opacity-60">{p.note}</p>
              <p className="mt-10 font-serif text-[64px] leading-none tracking-[-0.03em]">${p.amount}</p>
              <p className="mt-2 text-[15px] opacity-70">
                {p.credits.toLocaleString()} credits · ${(p.amount / p.credits).toFixed(2)} each
              </p>
              <Button
                variant={featured ? "cream" : "primary"}
                className="mt-8"
                disabled={!!buying}
                onClick={() => buy(key)}
              >
                {buying === key ? <Spinner /> : <ArrowUpRight />}
                Buy with PayPal
              </Button>
            </div>
          );
        })}
      </div>

      <h2 id="history" className="mt-16 scroll-mt-24 font-serif text-[40px] leading-none tracking-[-0.02em]">
        History
      </h2>
      <div className="mt-6 overflow-hidden rounded-card border-2 border-line bg-surface">
        {payments === null ? (
          <div className="grid place-items-center py-14">
            <Spinner />
          </div>
        ) : payments.length === 0 ? (
          <div className="flex items-center gap-4 px-7 py-10 text-muted">
            <Receipt className="size-6" /> No purchases yet — you&apos;re on the free starter credits.
          </div>
        ) : (
          <table className="w-full text-left text-[15px]">
            <thead>
              <tr className="border-b-2 border-stone text-sm text-muted">
                <th className="px-7 py-4 font-medium">Date</th>
                <th className="px-4 py-4 font-medium">Credits</th>
                <th className="px-4 py-4 font-medium">Amount</th>
                <th className="px-7 py-4 text-right font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id} className="border-b-2 border-stone last:border-0">
                  <td className="px-7 py-4">{formatDate(p.createdAt)}</td>
                  <td className="px-4 py-4">+{p.credits.toLocaleString()}</td>
                  <td className="px-4 py-4">${p.amount.toFixed(2)}</td>
                  <td className="px-7 py-4 text-right">
                    <span className="rounded-full bg-forest px-3 py-1 text-xs font-medium capitalize text-cream">
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
