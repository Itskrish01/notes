import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase/admin";
import { paypalClientId, paypalConfigured, paypalEnvironment } from "@/lib/paypal";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Browser-safe PayPal settings for the Web SDK (the client id is public by design). */
export async function GET() {
  let enabled = paypalConfigured();
  if (enabled) {
    try {
      enabled = !!getAdminDb();
    } catch (e) {
      console.error("[payments/config] Firebase Admin init failed", e);
      enabled = false;
    }
  }
  return NextResponse.json(
    {
      enabled,
      clientId: enabled ? paypalClientId() : null,
      environment: paypalEnvironment(),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
