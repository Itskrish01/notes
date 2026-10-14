"use client";

import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, ArrowRight, Check } from "lucide-react";
import { authedFetch } from "@/lib/firebase/auth";
import { track } from "@/lib/firebase/analytics";
import { Button } from "@/components/ui/button";
import { LoadingDots } from "@/components/ui/loading-dots";
import { BlueWord, IconTile } from "@/components/ui/marks";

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
          <h1 className="mt-6 text-heading font-semibold text-ink">Confirming your payment…</h1>
          <p className="mt-3 text-[16px] text-body">This only takes a moment. Please keep this tab open.</p>
        </>
      )}
      {state.kind === "done" && (
        <>
          <IconTile tone="green" className="animate-pop">
            <Check strokeWidth={3} />
          </IconTile>
          <h1 className="mt-8 text-display font-semibold text-ink">
            <span className="font-mono tracking-[-0.05em]">+{state.credits}</span> <BlueWord>credits</BlueWord>
          </h1>
          <p className="mt-4 text-[16px] text-body">Thank you — your balance has been topped up.</p>
          <div className="mt-8 flex gap-2">
            <Button asChild variant="primary">
              <Link href="/dashboard">
                Back to writing <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/dashboard/billing">View billing</Link>
            </Button>
          </div>
        </>
      )}
      {state.kind === "error" && (
        <>
          <IconTile tone="red">
            <AlertTriangle />
          </IconTile>
          <h1 className="mt-6 text-heading font-semibold text-ink">We couldn&apos;t confirm that payment</h1>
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
