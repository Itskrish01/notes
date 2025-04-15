import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { AlertOctagon, Coins } from "lucide-react";

export async function CreditsStatus() {
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  // Get user's credits from database
  const userCredits = await prisma.credits.findUnique({
    where: {
      userId: user.id,
    },
  });

  // If no credits record or has credits, show normal status
  if (!userCredits) {
    return (
      <div className="px-2 py-2">
        <div className="rounded-md bg-secondary px-3 py-2">
          <div className="flex items-center gap-2">
            <Coins className="h-4 w-4 text-yellow-500" />
            <span className="text-xs font-medium">50 Credits Available</span>
          </div>
        </div>
      </div>
    );
  }

  // If credits are low (less than 5)
  if (userCredits.amount <= 5 && userCredits.amount > 0) {
    return (
      <div className="px-2 py-2">
        <div className="rounded-md bg-yellow-500/10 border border-yellow-500/20 px-3 py-2">
          <div className="flex items-center gap-2 text-yellow-500">
            <Coins className="h-4 w-4" />
            <span className="text-xs font-medium">Credits Running Low</span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            You have {userCredits.amount} credits remaining.
            <br />
            Purchase more in settings.
          </p>
        </div>
      </div>
    );
  }

  // If credits are depleted
  if (userCredits.amount <= 0) {
    return (
      <div className="px-2 py-2">
        <div className="rounded-md bg-red-500/10 border border-red-500/20 px-3 py-2">
          <div className="flex items-center gap-2 text-red-500">
            <AlertOctagon className="h-4 w-4" />
            <span className="text-xs font-medium">No Credits Available</span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            You've used all your AI credits.
            <br />
            Purchase more in settings.
          </p>
        </div>
      </div>
    );
  }

  // Normal credits display
  return (
    <div className="px-2 py-2">
      <div className="rounded-md bg-secondary px-3 py-2">
        <div className="flex items-center gap-2">
          <Coins className="h-4 w-4 text-yellow-500" />
          <span className="text-xs font-medium">
            {userCredits.amount} Credits Available
          </span>
        </div>
      </div>
    </div>
  );
}
