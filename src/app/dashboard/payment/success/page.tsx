"use client";

import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, ArrowRight, Check } from "lucide-react";
import { authedFetch } from "@/lib/firebase/auth";
import { track } from "@/lib/firebase/analytics";
import { Button } from "@/components/ui/button";
import { Waveform } from "@/components/ui/waveform";
import { Squiggle } from "@/components/ui/squiggle";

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
    <div className="mx-auto flex min-h-[70vh] max-w-[900px] flex-col justify-center px-5 py-16 sm:px-8">
      {state.kind === "working" && (
        <>
          <Waveform bars={7} />
          <h1 className="mt-8 font-serif text-heading-lg">Confirming your payment…</h1>
          <p className="mt-4 text-body text-muted">This only takes a moment. Please keep this tab open.</p>
        </>
      )}
      {state.kind === "done" && (
        <>
          <span className="grid size-14 place-items-center rounded-full bg-forest text-cream">
            <Check className="size-7" strokeWidth={3} />
          </span>
          <h1 className="mt-8 font-serif text-display">
            +{state.credits} <Squiggle>credits.</Squiggle>
          </h1>
          <p className="mt-6 text-body text-muted">Thank you — your balance has been topped up.</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Button asChild variant="primary" size="lg">
              <Link href="/dashboard">
                Back to writing <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link href="/dashboard/billing">View billing</Link>
            </Button>
          </div>
        </>
      )}
      {state.kind === "error" && (
        <>
          <span className="grid size-14 place-items-center rounded-full bg-ember text-vast">
            <AlertTriangle className="size-7" />
          </span>
          <h1 className="mt-8 font-serif text-heading-lg">We couldn&apos;t confirm that payment.</h1>
          <p className="mt-4 max-w-lg text-body text-muted">{state.message}</p>
          <Button asChild variant="primary" size="lg" className="mt-10 w-fit">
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
