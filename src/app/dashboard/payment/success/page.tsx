import { redirect } from "next/navigation";
import { verifyPayment, capturePayPalOrder } from "@/lib/paypal";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; PayerID?: string }>;
}) {
  const params = await searchParams;
  const token = params.token; // PayPal uses 'token' parameter
  const payerId = params.PayerID; // PayPal also sends a PayerID
  const user = await getCurrentUser();

  // If no token or user, redirect back to settings
  if (!token || !user) {
    redirect("/dashboard/settings");
  }

  // Check if this payment has already been processed
  const existingPayment = await prisma.payment.findUnique({
    where: {
      stripePaymentId: token, // Using the same field for PayPal order ID
    },
  });

  let paymentInfo;

  if (existingPayment) {
    // Payment already processed
    paymentInfo = { success: true, credits: existingPayment.credits };
  } else {
    try {
      // Try to capture the payment first
      paymentInfo = await capturePayPalOrder(token);

      // If capture fails, just verify the payment
      if (!paymentInfo.success) {
        paymentInfo = await verifyPayment(token);
      }
    } catch (error) {
      console.error("Error capturing/verifying PayPal payment:", error);
      redirect("/dashboard/settings?error=payment-processing");
    }
  }

  if (!paymentInfo.success) {
    redirect("/dashboard/settings?error=payment-failed");
  }

  let updatedCredits = 0;

  // Only process payment if it hasn't been processed already
  if (!existingPayment) {
    try {
      const creditAmount = paymentInfo.credits || 0;
      const existingCredits = await prisma.credits.findUnique({
        where: {
          userId: user.id,
        },
      });

      if (existingCredits) {
        const updated = await prisma.credits.update({
          where: {
            userId: user.id,
          },
          data: {
            amount: existingCredits.amount + creditAmount,
            lastUpdated: new Date(),
          },
        });
        updatedCredits = updated.amount;
      } else {
        const created = await prisma.credits.create({
          data: {
            userId: user.id,
            amount: creditAmount,
            lastUpdated: new Date(),
          },
        });
        updatedCredits = created.amount;
      }

      // Record this payment to prevent duplicate processing
      await prisma.payment.create({
        data: {
          userId: user.id,
          amount: parseFloat((paymentInfo.credits || 0) / 10 + ""), // Convert credits to dollars
          credits: creditAmount,
          stripePaymentId: token, // Store PayPal order ID in the same field
          status: "succeeded",
        },
      });
    } catch (error) {
      console.error("Error updating credits:", error);
      redirect("/dashboard/settings?error=payment-processing");
    }
  } else {
    // Get current credit balance for already processed payments
    const currentCredits = await prisma.credits.findUnique({
      where: {
        userId: user.id,
      },
    });
    updatedCredits = currentCredits?.amount || 0;
  }

  // Show the updated credits amount
  return (
    <div className="w-full max-w-md mx-auto pt-16 px-4">
      <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-8 shadow-sm">
        <div className="flex flex-col items-center text-center">
          <div className="flex items-center justify-center w-16 h-16 rounded-full bg-green-50 dark:bg-green-900/20 mb-6">
            <Check className="h-8 w-8 text-green-600 dark:text-green-400" />
          </div>

          <h1 className="text-2xl font-bold tracking-tight mb-2">
            Payment Successful!
          </h1>

          <p className="text-muted-foreground mb-1">
            {paymentInfo.credits} credits have been added to your account.
          </p>

          <p className="text-sm font-medium mb-6">
            You now have <span className="font-bold">{updatedCredits}</span>{" "}
            credits available.
          </p>

          <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6">
            Payment method: <span className="font-medium">PayPal</span>
          </p>

          <Button asChild className="w-full gap-2">
            <Link href="/dashboard/settings">
              Continue to Settings
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
