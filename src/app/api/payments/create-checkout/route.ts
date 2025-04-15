import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { createPayPalOrder, CreditPackage } from "@/lib/paypal";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { packageType } = await req.json();

    if (!packageType || !["SMALL", "MEDIUM", "LARGE"].includes(packageType)) {
      return new NextResponse("Invalid package type", { status: 400 });
    }

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const successUrl = `${baseUrl}/dashboard/payment/success`;
    const cancelUrl = `${baseUrl}/dashboard/payment/cancelled`;

    const paypalOrder = await createPayPalOrder(
      session.user.id,
      packageType as CreditPackage,
      successUrl,
      cancelUrl
    );

    return NextResponse.json(paypalOrder);
  } catch (error) {
    console.error("[PAYMENT_ERROR]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}
