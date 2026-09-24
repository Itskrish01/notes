import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { captureOrder, paypalConfigured } from "@/lib/paypal";
import { getAdminDb } from "@/lib/firebase/admin";
import { STARTER_CREDITS } from "@/lib/firebase/config";
import { HttpError, requireUser } from "@/lib/firebase/server";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const user = await requireUser(req);
    const { orderId } = (await req.json().catch(() => ({}))) as { orderId?: string };
    if (!orderId || !/^[A-Z0-9]{6,40}$/i.test(orderId)) {
      return NextResponse.json({ error: "Missing order id." }, { status: 400 });
    }
    const db = getAdminDb();
    if (!paypalConfigured() || !db) {
      return NextResponse.json({ error: "Purchasing isn't set up on this deployment yet." }, { status: 503 });
    }

    const order = await captureOrder(orderId);
    if (order.uid !== user.uid) {
      return NextResponse.json({ error: "This payment belongs to another account." }, { status: 403 });
    }

    // Idempotent: the payment doc id is the PayPal order id.
    const paymentRef = db.doc(`users/${user.uid}/payments/${order.orderId}`);
    const creditsRef = db.doc(`credits/${user.uid}`);
    const credited = await db.runTransaction(async (tx) => {
      const [payment, credits] = await Promise.all([tx.get(paymentRef), tx.get(creditsRef)]);
      if (payment.exists) return false;
      tx.set(paymentRef, {
        amount: order.amount,
        credits: order.credits,
        status: "succeeded",
        provider: "paypal",
        createdAt: FieldValue.serverTimestamp(),
      });
      if (credits.exists) {
        tx.update(creditsRef, {
          amount: FieldValue.increment(order.credits),
          updatedAt: FieldValue.serverTimestamp(),
        });
      } else {
        tx.set(creditsRef, {
          amount: STARTER_CREDITS + order.credits,
          updatedAt: FieldValue.serverTimestamp(),
        });
      }
      return true;
    });

    return NextResponse.json({ credits: order.credits, alreadyCredited: !credited });
  } catch (e) {
    if (e instanceof HttpError) return NextResponse.json({ error: e.message }, { status: e.status });
    console.error("[payments/capture]", e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Couldn't complete the payment." },
      { status: 500 }
    );
  }
}
