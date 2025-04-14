"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AlertOctagon } from "lucide-react";

interface TokenLimitWarningProps {
  isOpen: boolean;
  onClose: () => void;
  usage: {
    currentUsage: number;
    limit: number;
  };
}

export function TokenLimitWarning({
  isOpen,
  onClose,
  usage,
}: TokenLimitWarningProps) {
  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2 text-red-500">
            <AlertOctagon className="h-5 w-5" />
            AI Token Limit Reached
          </AlertDialogTitle>
          <AlertDialogDescription className="space-y-3">
            <p>
              You've reached your AI token usage limit of{" "}
              <span className="font-medium">
                {(usage.limit / 1000000).toFixed(1)}M tokens
              </span>
              .
            </p>
            <p>
              Current usage:{" "}
              <span className="font-medium">
                {(usage.currentUsage / 1000000).toFixed(3)}M tokens
              </span>
            </p>
            <p className="text-sm border-l-2 border-red-200 pl-3 py-1 bg-red-50 dark:bg-red-950/20 dark:border-red-900/50 rounded-sm mt-2">
              To continue using AI features, please contact support to increase
              your limit or wait until the next billing cycle.
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction
            onClick={onClose}
            className="bg-black hover:bg-zinc-800 text-white dark:bg-white dark:text-black dark:hover:bg-zinc-200"
          >
            I Understand
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
