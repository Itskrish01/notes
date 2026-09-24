"use client";

import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { authedFetch } from "@/lib/firebase/auth";
import { track } from "@/lib/firebase/analytics";
import { Button } from "@/components/ui/button";
import { LoadingDots } from "@/components/ui/loading-dots";
import { CharacterMark, HighlightPill } from "@/components/ui/marks";

function Capture() {
  const params = useSearchParams();
  const orderId = params.get("token");
  const ran = useRef(false);
  const [state, setState] = useState<
    { kind: "working" } | { kind: "done"; credits: number } | { kind: "error"; message: string }
  >({ kind: "working" });

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    if (!orderId) {
      setState({ kind: "error", message: "No payment reference was found in the link." });
      return;
    }
    authedFetch("/api/payments/capture", { method: "POST", body: JSON.stringify({ orderId }) })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Payment failed");
        track("purchase", { value: data.credits, currency: "credits" });
        setState({ kind: "done", credits: data.credits });
      })
      .catch((e) => setState({ kind: "error", message: e instanceof Error ? e.message : "Payment failed" }));
  }, [orderId]);

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-[640px] flex-col items-center justify-center px-5 py-16 text-center">
      {state.kind === "working" && (
        <>
          <LoadingDots className="text-primary" />
          <h1 className="mt-6 text-heading font-bold">Confirming your payment…</h1>
          <p className="mt-3 text-[16px] text-body">This only takes a moment. Please keep this tab open.</p>
        </>
      )}
      {state.kind === "done" && (
        <>
          <div className="flex gap-2">
            <CharacterMark variant={0} size={48} className="animate-pop" />
            <CharacterMark variant={2} size={48} className="animate-pop [animation-delay:80ms]" />
            <CharacterMark variant={4} size={48} className="animate-pop [animation-delay:160ms]" />
          </div>
          <h1 className="mt-8 text-display font-bold">
            +{state.credits} <HighlightPill tone="marigold">credits</HighlightPill>
          </h1>
          <p className="mt-4 text-[16px] text-body">Thank you — your balance has been topped up.</p>
          <div className="mt-8 flex gap-2">
            <Button asChild variant="primary">
              <Link href="/dashboard">
                Back to writing <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="tint">
              <Link href="/dashboard/billing">View billing</Link>
            </Button>
          </div>
        </>
      )}
      {state.kind === "error" && (
        <>
          <span className="grid size-12 place-items-center rounded-xl bg-coral text-white">
            <AlertTriangle className="size-6" />
          </span>
          <h1 className="mt-6 text-heading font-bold">We couldn&apos;t confirm that payment</h1>
          <p className="mt-3 max-w-md text-[16px] text-body">{state.message}</p>
          <Button asChild variant="primary" className="mt-8">
            <Link href="/dashboard/billing">Back to billing</Link>
          </Button>
        </>
      )}
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense>
      <Capture />
    </Suspense>
  );
}
