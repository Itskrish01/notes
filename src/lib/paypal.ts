import "server-only";
import { CREDIT_PACKAGES, type CreditPackage } from "./credits";

/**
 * "production" for live payments, "sandbox" for testing. PAYPAL_ENV wins when
 * set; otherwise only the production deployment goes live — Vercel previews
 * and local dev default to sandbox so test builds never take real money.
 */
export function paypalEnvironment(): "production" | "sandbox" {
  const deployedLive = process.env.VERCEL_ENV
    ? process.env.VERCEL_ENV === "production"
    : process.env.NODE_ENV === "production";
  const env = (process.env.PAYPAL_ENV || (deployedLive ? "live" : "sandbox"))
    .trim()
    .toLowerCase();
  return env === "live" || env === "production" ? "production" : "sandbox";
}

const PAYPAL_API =
  paypalEnvironment() === "production" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";

/** Public, browser-safe identifier used to initialise the PayPal Web SDK. */
export function paypalClientId() {
  return process.env.PAYPAL_CLIENT_ID?.trim() ?? "";
}

export function paypalConfigured() {
  return !!(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET);
}

async function accessToken(extraParams = "") {
  const auth = Buffer.from(
    `${process.env.PAYPAL_CLIENT_ID?.trim()}:${process.env.PAYPAL_CLIENT_SECRET?.trim()}`
  ).toString("base64");
  const res = await fetch(`${PAYPAL_API}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: `grant_type=client_credentials${extraParams}`,
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`PayPal auth failed (${res.status})`);
  const data = (await res.json()) as { access_token: string };
  return data.access_token;
}

/**
 * Browser-safe client token for the Web SDK v6 (`createInstance({ clientToken })`).
 * PayPal's recommended auth for the SDK; returns null if PayPal won't issue one
 * so the caller can fall back to the public client id.
 */
export async function createClientToken(): Promise<string | null> {
  try {
    return await accessToken("&response_type=client_token");
  } catch (e) {
    console.error("[paypal] client token request failed", e);
    return null;
  }
}

let credentialsChecked = false;

/**
 * Confirms the client id/secret work against the selected PayPal environment.
 * Returns null when they do, or a human-readable reason (no secrets included).
 */
export async function checkPayPalCredentials(): Promise<string | null> {
  if (credentialsChecked) return null;
  try {
    await accessToken();
    credentialsChecked = true;
    return null;
  } catch (e) {
    const env = paypalEnvironment();
    const other = env === "production" ? "sandbox" : "live";
    const status = e instanceof Error ? e.message.match(/\((\d+)\)/)?.[1] : undefined;
    if (status === "401") {
      return `PayPal rejected these keys in ${env === "production" ? "live" : "sandbox"} mode. If they are ${other} keys, set PAYPAL_ENV=${other}`;
    }
    return `Couldn't reach PayPal to verify the keys (${e instanceof Error ? e.message : "unknown error"})`;
  }
}

interface PayPalOrder {
  id: string;
  status: string;
  links?: { href: string; rel: string }[];
  purchase_units?: { custom_id?: string; payments?: { captures?: { custom_id?: string }[] } }[];
}

/**
 * Creates an order for the PayPal Web SDK v6 one-time payment flow. The SDK
 * opens checkout in a popup/modal and calls back with the order id, so no
 * approval link is needed.
 */
export async function createOrder(uid: string, pkg: CreditPackage, origin: string) {
  const { credits, amount } = CREDIT_PACKAGES[pkg];
  const token = await accessToken();
  const res = await fetch(`${PAYPAL_API}/v2/checkout/orders`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "PayPal-Request-Id": crypto.randomUUID(),
      Prefer: "return=minimal",
    },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [
        {
          amount: { currency_code: "USD", value: amount.toFixed(2) },
          description: `${credits} Notes AI credits`,
          custom_id: JSON.stringify({ uid, pkg }),
        },
      ],
      payment_source: {
        paypal: {
          experience_context: {
            brand_name: "Notes AI",
            user_action: "PAY_NOW",
            shipping_preference: "NO_SHIPPING",
            return_url: `${origin}/dashboard/billing`,
            cancel_url: `${origin}/dashboard/billing`,
          },
        },
      },
    }),
    cache: "no-store",
  });
  const data = (await res.json()) as PayPalOrder;
  if (!res.ok || !data.id) {
    console.error("[paypal] create order failed", res.status, JSON.stringify(data).slice(0, 500));
    throw new Error(`PayPal order failed (${res.status})`);
  }
  return { orderId: data.id };
}

/** Captures (or re-reads an already captured) order and returns who paid for what. */
export async function captureOrder(orderId: string) {
  const token = await accessToken();
  const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };

  const lookup = await fetch(`${PAYPAL_API}/v2/checkout/orders/${encodeURIComponent(orderId)}`, {
    headers,
    cache: "no-store",
  });
  if (!lookup.ok) throw new Error("Order not found");
  let order = (await lookup.json()) as PayPalOrder;

  if (order.status === "APPROVED") {
    const res = await fetch(`${PAYPAL_API}/v2/checkout/orders/${encodeURIComponent(orderId)}/capture`, {
      method: "POST",
      headers: { ...headers, "PayPal-Request-Id": `capture-${orderId}` },
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`PayPal capture failed (${res.status})`);
    order = (await res.json()) as PayPalOrder;
  }

  if (order.status !== "COMPLETED") {
    throw new Error(`Payment is ${order.status.toLowerCase()} and can't be completed.`);
  }

  const unit = order.purchase_units?.[0];
  const raw = unit?.custom_id ?? unit?.payments?.captures?.[0]?.custom_id;
  if (!raw) throw new Error("Order is missing purchase details");
  const meta = JSON.parse(raw) as { uid: string; pkg: CreditPackage };
  const pkg = CREDIT_PACKAGES[meta.pkg];
  if (!pkg) throw new Error("Unknown credit package");
  return { orderId: order.id, uid: meta.uid, credits: pkg.credits, amount: pkg.amount };
}
