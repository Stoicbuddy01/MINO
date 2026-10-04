import * as React from "react";
import { cn } from "../../lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" | "glow";
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const variantStyles = {
    default: "border-transparent bg-foreground text-background shadow-xs hover:opacity-90",
    secondary: "border-transparent bg-surface-elevated text-foreground hover:bg-surface-elevated/80",
    destructive: "border-transparent bg-red-500/10 text-red-500 border border-red-500/20",
    outline: "text-foreground border border-border",
    success: "border-[#1DB954]/30 bg-[#1DB954]/10 text-[#1DB954] font-semibold",
    warning: "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400 font-semibold",
    glow: "border-foreground/20 bg-foreground/5 text-foreground backdrop-blur-md",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-hidden",
        variantStyles[variant],
        className
      )}
      {...props}
    />
  );
}

export { Badge };
