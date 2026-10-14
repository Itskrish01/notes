"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  loadCoreSdkScript,
  type OneTimePaymentSession,
} from "@paypal/paypal-js/sdk-v6";
import { toast } from "sonner";
import { authedFetch } from "@/lib/firebase/auth";
import { track } from "@/lib/firebase/analytics";
import type { CreditPackage } from "@/lib/credits";

export type CheckoutStatus = "loading" | "ready" | "unavailable" | "error";

async function createOrder(pkg: CreditPackage): Promise<{ orderId: string }> {
  const res = await authedFetch("/api/payments/create-checkout", {
    method: "POST",
    body: JSON.stringify({ packageType: pkg }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.orderId) throw new Error(data.error ?? "Couldn't start checkout.");
  return { orderId: data.orderId };
}

async function captureOrder(orderId: string): Promise<number> {
  const res = await authedFetch("/api/payments/capture", {
    method: "POST",
    body: JSON.stringify({ orderId }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Payment couldn't be completed.");
  return Number(data.credits ?? 0);
}

/**
 * PayPal Web SDK v6 one-time payments: loads the core SDK, checks
 * eligibility and exposes `checkout(pkg)` for each <paypal-button>.
 * Checkout opens in a PayPal popup/modal; the order is captured server-side
 * in onApprove and the new balance arrives through the Firestore listener.
 */
export function usePayPalCheckout() {
  const [status, setStatus] = useState<CheckoutStatus>("loading");
  const [pending, setPending] = useState<CreditPackage | null>(null);
  const [capturing, setCapturing] = useState(false);
  const [reason, setReason] = useState<string | null>(null);
  const session = useRef<OneTimePaymentSession | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/payments/config", { cache: "no-store" });
        const config = (await res.json()) as {
          enabled: boolean;
          clientId: string | null;
          clientToken?: string | null;
          environment: "production" | "sandbox";
          deployment?: string;
          reason?: string | null;
        };
        if (!config.enabled || !config.clientId) {
          if (!cancelled) {
            setReason(
              `${config.reason ?? "PayPal isn't configured"}${config.deployment ? ` for the ${config.deployment} environment` : ""}.`
            );
            setStatus("unavailable");
          }
          return;
        }

        const paypal = await loadCoreSdkScript({ environment: config.environment });
        if (!paypal) throw new Error("PayPal SDK failed to load");

        const base = { components: ["paypal-payments"] as const, pageType: "checkout" as const };
        const sdk = await paypal.createInstance(
          config.clientToken ? { ...base, clientToken: config.clientToken } : { ...base, clientId: config.clientId }
        );
        // Eligibility is advisory: the PayPal wallet is offered for USD almost
        // everywhere, so a failed lookup shouldn't hide checkout. Any real
        // problem surfaces in the PayPal window via onError.
        const methods = await sdk.findEligibleMethods({ currencyCode: "USD" }).catch((e: unknown) => {
          console.warn("[paypal] eligibility lookup failed; offering PayPal anyway", e);
          return null;
        });
        if (methods && !methods.isEligible("paypal")) {
          if (!cancelled) {
            setReason(
              `PayPal says this account isn't eligible in ${config.environment} mode — check that PAYPAL_ENV matches your client ID (sandbox vs live).`
            );
            setStatus("unavailable");
          }
          return;
        }

        session.current = sdk.createPayPalOneTimePaymentSession({
          async onApprove({ orderId }) {
            setCapturing(true);
            try {
              const credits = await captureOrder(orderId);
              track("purchase", { value: credits, currency: "credits" });
              toast.success(`+${credits.toLocaleString()} credits added. Thank you!`);
            } catch (e) {
              toast.error(e instanceof Error ? e.message : "Payment couldn't be completed.");
            } finally {
              setCapturing(false);
              setPending(null);
            }
          },
          onCancel() {
            setPending(null);
            toast("Checkout cancelled — no charge was made.");
          },
          onError(error) {
            console.error("[paypal]", error);
            setPending(null);
            toast.error(error?.message || "PayPal ran into a problem. Please try again.");
          },
        });
        if (!cancelled) setStatus("ready");
      } catch (e) {
        console.error("[paypal] init failed", e);
        if (!cancelled) {
          setReason(e instanceof Error ? e.message : null);
          setStatus("error");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const checkout = useCallback(async (pkg: CreditPackage) => {
    if (!session.current) return;
    setPending(pkg);
    try {
      // Don't await createOrder before start(): PayPal needs the click's
      // transient activation to open its popup.
      const orderPromise = createOrder(pkg);
      orderPromise.catch(() => {});
      await session.current.start({ presentationMode: "auto" }, orderPromise);
    } catch (e) {
      console.error("[paypal] start failed", e);
      toast.error(e instanceof Error ? e.message : "Couldn't open PayPal.");
      setPending(null);
    }
  }, []);

  return { status, reason, checkout, pending, capturing };
}
