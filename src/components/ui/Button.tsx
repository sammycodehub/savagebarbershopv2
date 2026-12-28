import { cn } from "@/lib/utils";
import { type ButtonHTMLAttributes, forwardRef } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "light";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-accent text-accent-foreground hover:bg-accent-hover disabled:opacity-45 disabled:cursor-not-allowed",
  secondary:
    "bg-bg-surface border border-border-strong text-text-primary hover:bg-bg-surface-hover disabled:opacity-45 disabled:cursor-not-allowed",
  light:
    "bg-text-primary text-bg-canvas hover:opacity-90 disabled:opacity-45 disabled:cursor-not-allowed",
  ghost:
    "bg-transparent text-text-muted hover:text-text-primary disabled:opacity-45 disabled:cursor-not-allowed",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "min-h-11 text-sm px-4 py-2 rounded-full",
  md: "min-h-11 text-[15px] px-5 py-2.5 rounded-full",
  lg: "min-h-12 text-base px-7 py-3 rounded-full",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-semibold transition-colors duration-150 cursor-pointer active:opacity-90",
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
