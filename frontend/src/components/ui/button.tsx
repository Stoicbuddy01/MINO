import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "../../lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link" | "glow";
  size?: "default" | "sm" | "lg" | "icon" | "pill";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";

    const variantStyles = {
      default: "bg-foreground text-background shadow-xs hover:opacity-90 active:scale-[0.98]",
      destructive: "bg-red-500 text-white shadow-xs hover:bg-red-600 active:scale-[0.98]",
      outline: "border border-border bg-background shadow-2xs hover:bg-surface-elevated hover:text-foreground active:scale-[0.98]",
      secondary: "bg-surface-elevated text-foreground shadow-2xs hover:bg-surface-elevated/80 active:scale-[0.98]",
      ghost: "hover:bg-surface-elevated hover:text-foreground",
      link: "text-foreground underline-offset-4 hover:underline",
      glow: "bg-foreground text-background shadow-lg shadow-foreground/10 hover:shadow-xl hover:shadow-foreground/20 hover:opacity-95 active:scale-[0.98]",
    };

    const sizeStyles = {
      default: "h-10 px-4 py-2 text-sm",
      sm: "h-8 rounded-md px-3 text-xs",
      lg: "h-12 rounded-xl px-8 text-base font-semibold",
      icon: "h-9 w-9",
      pill: "h-9 px-5 rounded-full text-xs font-semibold",
    };

    return (
      <Comp
        className={cn(
          "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium transition-all focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button };
