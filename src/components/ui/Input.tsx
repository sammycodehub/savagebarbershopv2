import { cn } from "@/lib/utils";
import { type InputHTMLAttributes, forwardRef } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, id, ...props }, ref) => {
    const inputId = id ?? props.name;
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-text-muted-dark"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            "min-h-12 w-full rounded-[var(--radius-input)] border border-border-dark bg-bg-surface px-4 py-3 text-[15px] text-text-on-dark placeholder:text-text-muted-dark/70",
            "focus:border-accent-gold transition-colors",
            error && "border-status-error focus:border-status-error",
            className
          )}
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : undefined}
          {...props}
        />
        {error && (
          <p id={`${inputId}-error`} className="text-sm text-status-error">
            {error}
          </p>
        )}
      </div>
    );
  }
);
Input.displayName = "Input";
