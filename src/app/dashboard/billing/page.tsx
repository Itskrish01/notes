"use client";

import { useEffect, useState } from "react";
import { collection, onSnapshot, orderBy, query, Timestamp } from "firebase/firestore";
import { AlertTriangle, Receipt, Sparkles } from "lucide-react";
import { useWorkspace } from "@/providers/workspace-provider";
import { Spinner } from "@/components/ui/spinner";
import { LoadingDots } from "@/components/ui/loading-dots";
import { usePayPalCheckout } from "@/components/billing/use-paypal-checkout";
import { PageHeader } from "@/components/app/page-header";
import { getDb } from "@/lib/firebase/db";
import { CREDIT_PACKAGES, type CreditPackage } from "@/lib/credits";
import { cn, formatDate } from "@/lib/utils";
import type { Payment } from "@/lib/types";

export default function BillingPage() {
  const { credits, user } = useWorkspace();
  const [payments, setPayments] = useState<Payment[] | null>(null);
  const paypal = usePayPalCheckout();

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

  const used = Math.max(0, 50 + (payments ?? []).reduce((s, p) => s + p.credits, 0) - (credits ?? 50));

  const total = 50 + (payments ?? []).reduce((s, p) => s + p.credits, 0);
  const pct = credits === null ? 0 : Math.min(100, Math.round((credits / Math.max(total, 1)) * 100));

  return (
    <div className="mx-auto max-w-[1000px] px-4 pb-24 pt-8 sm:px-10 lg:pt-14">
      <PageHeader
        icon={<Sparkles />}
        title="Credits & billing"
        description="Every AI action uses one credit. Credits never expire."
      />

      <div className="mt-8 grid gap-3 md:grid-cols-3">
        <div className="relative overflow-hidden rounded-[28px] bg-[linear-gradient(180deg,#145aff_0%,#6d97ff_100%)] p-7 text-white shadow-glow md:col-span-2 dark:bg-[linear-gradient(180deg,#1d4fd8_0%,#0b1235_100%)]">
          <p className="flex items-center gap-2 text-sm font-medium text-white/80">
            <span className="size-1.5 rounded-full bg-mint" /> Available credits
          </p>
          <p className="mt-4 text-[72px] font-semibold tabular-nums leading-none tracking-[-0.05em]">{credits ?? "—"}</p>
          <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-white/20">
            <div className="h-full rounded-full bg-white transition-[width] duration-500" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-2 font-mono text-[12px] text-white/70">
            {credits ?? 0} / {total.toLocaleString()} remaining
          </p>
        </div>
        <div className="grid gap-3">
          <div className="rounded-3xl border border-line bg-surface p-5 shadow-sm">
            <p className="text-sm text-muted">Actions used so far</p>
            <p className="mt-1 text-[32px] font-semibold tabular-nums tracking-[-0.04em] text-ink">{used}</p>
          </div>
          <div className="rounded-3xl border border-line bg-primary-tint p-5">
            <Sparkles className="size-5 text-primary" />
            <p className="mt-3 text-sm font-medium text-ink">Every account starts with 50 free credits.</p>
          </div>
        </div>
      </div>

      <h2 className="mt-14 text-heading-sm font-semibold text-ink">Top up</h2>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {(Object.keys(CREDIT_PACKAGES) as CreditPackage[]).map((key) => {
          const p = CREDIT_PACKAGES[key];
          const featured = key === "MEDIUM";
          return (
            <div
              key={key}
              className={cn(
                "flex flex-col rounded-3xl border bg-surface p-6",
                featured ? "border-primary shadow-glow" : "border-line shadow-sm"
              )}
            >
              <div className="flex items-center justify-between">
                <p className="text-[15px] font-semibold text-ink">{p.label}</p>
                {featured && (
                  <span className="rounded-full bg-primary-tint px-2 py-0.5 text-caption font-medium text-primary">Popular</span>
                )}
              </div>
              <p className="text-sm text-muted">{p.note}</p>
              <p className="mt-6 text-[40px] font-semibold tabular-nums leading-none tracking-[-0.04em] text-ink">${p.amount}</p>
              <p className="mt-2 text-sm text-body">
                <span className="font-medium tabular-nums text-ink">{p.credits.toLocaleString()}</span> credits · ${(p.amount / p.credits).toFixed(2)} each
              </p>
              <div className="mt-6 min-h-[44px]">
                {paypal.status === "ready" ? (
                  <div
                    className={cn(
                      "rounded-full transition-opacity",
                      (paypal.capturing || (paypal.pending && paypal.pending !== key)) && "pointer-events-none opacity-50"
                    )}
                  >
                    <paypal-button
                      type="pay"
                      className="block w-full"
                      onClick={() => paypal.checkout(key)}
                    />
                  </div>
                ) : paypal.status === "loading" ? (
                  <div className="flex h-11 items-center justify-center rounded-full bg-fog text-muted">
                    <LoadingDots />
                  </div>
                ) : (
                  <div className="flex h-11 items-center justify-center rounded-full bg-fog text-sm text-muted">
                    Unavailable
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {paypal.capturing && (
        <div className="mt-4 flex items-center gap-2 rounded-2xl bg-primary-tint px-4 py-3 text-sm font-medium text-primary">
          <Spinner className="size-3.5" /> Confirming your payment and adding credits…
        </div>
      )}
      {(paypal.status === "unavailable" || paypal.status === "error") && (
        <div className="mt-4 flex items-start gap-2 rounded-2xl border border-danger/30 bg-danger-tint px-4 py-3 text-sm text-danger">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-medium">
              {paypal.status === "unavailable"
                ? "Purchasing isn't set up on this deployment yet."
                : "PayPal couldn't load. Disable ad-blockers for this site or try again later."}
            </p>
            {paypal.reason && <p className="mt-0.5 text-danger/80">{paypal.reason}</p>}
          </div>
        </div>
      )}
      <p className="mt-3 text-caption text-muted">
        Payments are processed securely by PayPal. You can pay with a PayPal account or a card.
      </p>

      <h2 id="history" className="mt-14 scroll-mt-24 text-heading-sm font-semibold text-ink">
        History
      </h2>
      <div className="mt-4 overflow-hidden rounded-3xl border border-line bg-surface shadow-sm">
        {payments === null ? (
          <div className="grid place-items-center py-12 text-muted">
            <Spinner />
          </div>
        ) : payments.length === 0 ? (
          <div className="flex items-center gap-3 px-5 py-8 text-sm text-body">
            <Receipt className="size-5 text-muted" /> No purchases yet — you&apos;re on the free starter credits.
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-fog/60 text-caption text-muted">
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Credits</th>
                <th className="px-4 py-3 font-medium">Amount</th>
                <th className="px-5 py-3 text-right font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id} className="border-b border-line last:border-0 hover:bg-hover">
                  <td className="px-5 py-3">{formatDate(p.createdAt)}</td>
                  <td className="px-4 py-3 font-mono">+{p.credits.toLocaleString()}</td>
                  <td className="px-4 py-3 font-mono">${p.amount.toFixed(2)}</td>
                  <td className="px-5 py-3 text-right">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-mint/12 px-2 py-0.5 text-caption font-medium capitalize text-[#0f9d24]">
                      <span className="size-1.5 rounded-full bg-mint" />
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
