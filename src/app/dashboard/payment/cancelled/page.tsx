import { X, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function PaymentCancelledPage() {
  return (
    <div className="w-full max-w-md mx-auto pt-16 px-4">
      <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-8 shadow-sm">
        <div className="flex flex-col items-center text-center">
          <div className="flex items-center justify-center w-16 h-16 rounded-full bg-red-50 dark:bg-red-900/20 mb-6">
            <X className="h-8 w-8 text-red-600 dark:text-red-400" />
          </div>

          <h1 className="text-2xl font-bold tracking-tight mb-2">
            Payment Cancelled
          </h1>

          <p className="text-muted-foreground mb-6">
            Your payment was cancelled. No credits were added to your account.
          </p>

          <Button asChild className="w-full gap-2">
            <Link href="/dashboard/settings">
              Return to Settings
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
