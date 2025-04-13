import React from "react";
import { cn } from "@/lib/utils";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BorderBeam } from "../magicui/border-beam";

interface AIGradientButtonProps {
  loading: boolean;
  onClick: () => void;
  label: string;
  icon?: React.ReactNode;
  className?: string;
  disabled?: boolean;
  gradient?: "blue-purple" | "green-blue" | "pink-orange" | "default";
  size?: "xs" | "sm" | "md" | "lg";
}

export function AIGradientButton({
  loading,
  onClick,
  label,
  icon = <Sparkles className="h-4 w-4" />,
  className,
  disabled = false,
  gradient = "default",
  size = "sm",
}: AIGradientButtonProps) {
  return (
    <Button
      variant="outline"
      onClick={onClick}
      disabled={disabled || loading}
      className={cn(
        "relative overflow-hidden border group transition-all",
        loading && "cursor-not-allowed",
        className
      )}
    >
      {loading && (
        <BorderBeam
          size={40}
          initialOffset={20}
          className="from-transparent via-yellow-500 to-transparent"
          transition={{
            type: "spring",
            stiffness: 60,
            damping: 20,
          }}
        />
      )}
      <div className={cn("relative z-10 flex items-center gap-1.5")}>
        {icon}
        <span>{label}</span>
      </div>

      {/* Advanced gradient background */}
      <div
        className={cn(
          "absolute inset-0 opacity-0 bg-gradient-to-r",
          loading
            ? "opacity-100 gradient-pulse"
            : "group-hover:opacity-10 ai-button-shine transition-opacity"
        )}
      />
    </Button>
  );
}
