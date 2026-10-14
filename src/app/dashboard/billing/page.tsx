"use client";

import { useEffect, useState } from "react";
import { collection, onSnapshot, orderBy, query, Timestamp } from "firebase/firestore";
import { AlertTriangle, Receipt, Sparkles } from "lucide-react";
import { useWorkspace } from "@/providers/workspace-provider";
import { Spinner } from "@/components/ui/spinner";
import { LoadingDots } from "@/components/ui/loading-dots";
import { usePayPalCheckout } from "@/components/billing/use-paypal-checkout";
import { CharacterMark } from "@/components/ui/marks";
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

  return (
    <div className="mx-auto max-w-[1000px] px-4 pb-24 pt-8 sm:px-10 lg:pt-14">
      <p className="text-[40px] leading-none">✨</p>
      <h1 className="mt-3 text-heading font-bold">Credits & billing</h1>
      <p className="mt-2 text-[15px] text-body">Every AI action uses one credit. Credits never expire.</p>

      <div className="mt-8 grid gap-3 md:grid-cols-3">
        <div className="relative overflow-hidden rounded-xl bg-midnight p-6 text-white md:col-span-2">
          <p className="text-sm text-white/60">Available credits</p>
          <p className="mt-3 text-display-lg font-bold">{credits ?? "—"}</p>
          <CharacterMark variant={2} size={52} className="absolute right-6 top-6 animate-bob" />
        </div>
        <div className="grid gap-3">
          <div className="rounded-xl border border-line bg-surface p-5">
            <p className="text-sm text-body">Actions used so far</p>
            <p className="mt-1 text-[32px] font-bold tracking-tight">{used}</p>
          </div>
          <div className="rounded-xl bg-sky p-5 text-black">
            <Sparkles className="size-5" />
            <p className="mt-3 text-sm font-medium">Every account starts with 50 free credits.</p>
          </div>
        </div>
      </div>

      <h2 className="mt-14 text-heading-sm font-semibold">Top up</h2>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {(Object.keys(CREDIT_PACKAGES) as CreditPackage[]).map((key) => {
          const p = CREDIT_PACKAGES[key];
          const featured = key === "MEDIUM";
          return (
            <div
              key={key}
              className={cn("flex flex-col rounded-xl p-6", featured ? "bg-marigold text-black" : "border border-line bg-surface")}
            >
              <div className="flex items-center justify-between">
                <p className="text-[15px] font-semibold">{p.label}</p>
                {featured && <span className="rounded-full bg-black px-2 py-0.5 text-caption font-medium text-white">Popular</span>}
              </div>
              <p className={cn("text-sm", featured ? "text-black/60" : "text-body")}>{p.note}</p>
              <p className="mt-6 text-display-sm font-bold">${p.amount}</p>
              <p className={cn("mt-1 text-sm", featured ? "text-black/70" : "text-body")}>
                {p.credits.toLocaleString()} credits · ${(p.amount / p.credits).toFixed(2)} each
              </p>
              <div className="mt-6 min-h-[44px]">
                {paypal.status === "ready" ? (
                  <div
                    className={cn(
                      "rounded-lg transition-opacity",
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
                  <div className="flex h-11 items-center justify-center rounded-lg bg-black/[0.05] text-ink/40">
                    <LoadingDots />
                  </div>
                ) : (
                  <div className="flex h-11 items-center justify-center rounded-lg bg-black/[0.05] text-sm text-ink/45">
                    Unavailable
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {paypal.capturing && (
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-primary-tint px-4 py-3 text-sm font-medium text-primary">
          <Spinner className="size-3.5" /> Confirming your payment and adding credits…
        </div>
      )}
      {(paypal.status === "unavailable" || paypal.status === "error") && (
        <div className="mt-4 flex items-start gap-2 rounded-lg bg-danger-tint px-4 py-3 text-sm text-danger">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          {paypal.status === "unavailable"
            ? "Purchasing isn't set up on this deployment yet."
            : "PayPal couldn't load. Disable ad-blockers for this site or try again later."}
        </div>
      )}
      <p className="mt-3 text-caption text-ink/40">
        Payments are processed securely by PayPal. You can pay with a PayPal account or a card.
      </p>

      <h2 id="history" className="mt-14 scroll-mt-24 text-heading-sm font-semibold">
        History
      </h2>
      <div className="mt-4 overflow-hidden rounded-xl border border-line bg-surface">
        {payments === null ? (
          <div className="grid place-items-center py-12 text-ink/40">
            <Spinner />
          </div>
        ) : payments.length === 0 ? (
          <div className="flex items-center gap-3 px-5 py-8 text-sm text-body">
            <Receipt className="size-5 text-ink/40" /> No purchases yet — you&apos;re on the free starter credits.
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line text-caption text-ink/50">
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
                  <td className="px-4 py-3">+{p.credits.toLocaleString()}</td>
                  <td className="px-4 py-3">${p.amount.toFixed(2)}</td>
                  <td className="px-5 py-3 text-right">
                    <span className="tag-green rounded px-1.5 py-0.5 text-caption font-medium capitalize">{p.status}</span>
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
