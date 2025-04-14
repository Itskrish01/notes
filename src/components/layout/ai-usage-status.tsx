import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { AlertOctagon } from "lucide-react";

export async function AIUsageStatus() {
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  // Get user's AI usage from database
  const aiUsage = await prisma.aIUsage.findFirst({
    where: {
      userId: user.id,
    },
  });

  // If no usage or under limit, don't show anything
  if (!aiUsage || aiUsage.totalTokensUsed < 1000000) {
    return null;
  }

  // User has exceeded token limit
  return (
    <div className="px-2 py-2">
      <div className="rounded-md bg-red-500/10 border border-red-500/20 px-3 py-2">
        <div className="flex items-center gap-2 text-red-500">
          <AlertOctagon className="h-4 w-4" />
          <span className="text-xs font-medium">AI Usage Limit Reached</span>
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          You've used {(aiUsage.totalTokensUsed / 1000000).toFixed(1)}M tokens.
          <br />
          Contact support to increase your limit.
        </p>
      </div>
    </div>
  );
}
