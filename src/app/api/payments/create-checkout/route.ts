import { NextResponse } from "next/server";
import { CREDIT_PACKAGES, type CreditPackage } from "@/lib/credits";
import { createOrder, paypalConfigured } from "@/lib/paypal";
import { getAdminDb } from "@/lib/firebase/admin";
import { HttpError, requireUser } from "@/lib/firebase/server";
import { siteConfig } from "@/lib/site";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const user = await requireUser(req);
    const { packageType } = (await req.json().catch(() => ({}))) as { packageType?: string };
    if (!packageType || !(packageType in CREDIT_PACKAGES)) {
      return NextResponse.json({ error: "Choose a credit package." }, { status: 400 });
    }
    if (!paypalConfigured() || !getAdminDb()) {
      return NextResponse.json(
        { error: "Purchasing isn't set up on this deployment yet." },
        { status: 503 }
      );
    }
    const origin = req.headers.get("origin") ?? siteConfig.url;
    const order = await createOrder(
      user.uid,
      packageType as CreditPackage,
      `${origin}/dashboard/payment/success`,
      `${origin}/dashboard/payment/cancelled`
    );
    return NextResponse.json(order);
  } catch (e) {
    if (e instanceof HttpError) return NextResponse.json({ error: e.message }, { status: e.status });
    console.error("[payments/create]", e);
    return NextResponse.json({ error: "Couldn't start checkout." }, { status: 500 });
  }
}
