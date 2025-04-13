import React from "react";
import { cn } from "@/lib/utils";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AIGradientButtonProps {
  loading: boolean;
  onClick: () => void;
  label: string;
  icon?: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

export function AIGradientButton({
  loading,
  onClick,
  label,
  icon = <Sparkles className="h-4 w-4" />,
  className,
  disabled = false,
}: AIGradientButtonProps) {
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={onClick}
      disabled={disabled || loading}
      className={cn(
        "relative overflow-hidden border group transition-all",
        loading && "cursor-not-allowed",
        className
      )}
    >
      <div className="relative z-10 flex items-center gap-1.5">
        {icon}
        <span>{label}</span>
      </div>

      {/* Apple Intelligence-style gradient background */}
      <div
        className={cn(
          "absolute inset-0 opacity-0 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400",
          loading
            ? "animate-shimmer opacity-100"
            : "group-hover:opacity-10 transition-opacity"
        )}
        style={{
          backgroundSize: loading ? "200% 100%" : "100% 100%",
        }}
      />

      {/* Overlay for non-loading hover state */}
      {!loading && (
        <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
      )}
    </Button>
  );
}
