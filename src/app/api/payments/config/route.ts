import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase/admin";
import { checkPayPalCredentials, createClientToken, paypalClientId, paypalEnvironment } from "@/lib/paypal";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Names the first missing piece of server config (env var names only, never values). */
async function missingConfig(): Promise<string | null> {
  if (!process.env.PAYPAL_CLIENT_ID?.trim()) return "PAYPAL_CLIENT_ID is not set";
  if (!process.env.PAYPAL_CLIENT_SECRET?.trim()) return "PAYPAL_CLIENT_SECRET is not set";
  try {
    if (!getAdminDb()) return "FIREBASE_SERVICE_ACCOUNT_KEY is not set";
  } catch (e) {
    console.error("[payments/config] Firebase Admin init failed", e);
    return "FIREBASE_SERVICE_ACCOUNT_KEY couldn't be read — paste the whole service-account JSON";
  }
  return checkPayPalCredentials();
}

/** Browser-safe PayPal settings for the Web SDK (the client id is public by design). */
export async function GET() {
  const reason = await missingConfig();
  const deployment = process.env.VERCEL_ENV ?? process.env.NODE_ENV;
  if (reason) console.warn(`[payments/config] purchasing disabled on ${deployment}: ${reason}`);
  const clientToken = reason ? null : await createClientToken();
  return NextResponse.json(
    {
      enabled: !reason,
      clientId: reason ? null : paypalClientId(),
      clientToken,
      environment: paypalEnvironment(),
      deployment,
      reason,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
