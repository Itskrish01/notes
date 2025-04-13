import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LoadingSpinnerProps {
  className?: string;
  size?: "sm" | "default" | "lg" | "xl";
  centered?: boolean;
}

export function LoadingSpinner({
  className,
  size = "default",
  centered = true,
}: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: "h-4 w-4",
    default: "h-6 w-6",
    lg: "h-8 w-8",
    xl: "h-12 w-12",
  };

  return (
    <div
      className={cn(
        "flex items-center justify-center",
        centered && "min-h-[400px]",
        className
      )}
    >
      <div className="flex flex-col items-center gap-2">
        <Loader2
          className={cn("animate-spin text-primary/60", sizeClasses[size])}
        />
        <p className="text-sm text-muted-foreground animate-pulse">
          Loading...
        </p>
      </div>
    </div>
  );
}
