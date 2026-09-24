import "server-only";
import { CREDIT_PACKAGES, type CreditPackage } from "./credits";

const PAYPAL_API =
  (process.env.PAYPAL_ENV ?? (process.env.NODE_ENV === "production" ? "live" : "sandbox")) === "live"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";

export function paypalConfigured() {
  return !!(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET);
}

async function accessToken() {
  const auth = Buffer.from(
    `${process.env.PAYPAL_CLIENT_ID?.trim()}:${process.env.PAYPAL_CLIENT_SECRET?.trim()}`
  ).toString("base64");
  const res = await fetch(`${PAYPAL_API}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`PayPal auth failed (${res.status})`);
  const data = (await res.json()) as { access_token: string };
  return data.access_token;
}

interface PayPalOrder {
  id: string;
  status: string;
  links?: { href: string; rel: string }[];
  purchase_units?: { custom_id?: string; payments?: { captures?: { custom_id?: string }[] } }[];
}

export async function createOrder(
  uid: string,
  pkg: CreditPackage,
  returnUrl: string,
  cancelUrl: string
) {
  const { credits, amount } = CREDIT_PACKAGES[pkg];
  const token = await accessToken();
  const res = await fetch(`${PAYPAL_API}/v2/checkout/orders`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [
        {
          amount: { currency_code: "USD", value: amount.toFixed(2) },
          description: `${credits} Notes AI credits`,
          custom_id: JSON.stringify({ uid, pkg }),
        },
      ],
      application_context: {
        brand_name: "Notes AI",
        user_action: "PAY_NOW",
        shipping_preference: "NO_SHIPPING",
        return_url: returnUrl,
        cancel_url: cancelUrl,
      },
    }),
    cache: "no-store",
  });
  const data = (await res.json()) as PayPalOrder;
  if (!res.ok) throw new Error(`PayPal order failed (${res.status})`);
  const approve = data.links?.find((l) => l.rel === "approve")?.href;
  if (!approve) throw new Error("PayPal did not return an approval link");
  return { id: data.id, approveUrl: approve };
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
