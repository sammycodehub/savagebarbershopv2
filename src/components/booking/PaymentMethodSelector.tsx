"use client";

import { Banknote, Check, CreditCard } from "lucide-react";
import type { PaymentOption } from "@/types";
import { cn } from "@/lib/utils";

export function PaymentMethodSelector({
  value,
  onChange,
}: {
  value: PaymentOption;
  onChange: (value: PaymentOption) => void;
}) {
  const options: {
    value: PaymentOption;
    label: string;
    description: string;
    icon: React.ReactNode;
  }[] = [
    {
      value: "pay_in_person",
      label: "Pay in person",
      description: "Cash or card at the shop",
      icon: <Banknote size={20} aria-hidden="true" />,
    },
    {
      value: "pay_online",
      label: "Pay online",
      description: "Secure checkout with Paystack",
      icon: <CreditCard size={20} aria-hidden="true" />,
    },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {options.map((option) => {
        const isSelected = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onChange(option.value)}
            className={cn(
              "flex min-h-16 items-start gap-3 rounded-[var(--radius-card)] border-2 p-4 text-left transition-colors",
              isSelected
                ? "border-accent bg-bg-surface-hover text-text-primary"
                : "border-border-subtle bg-bg-surface text-text-primary hover:border-border-strong"
            )}
          >
            <span
              className={cn(
                "mt-0.5 shrink-0",
                isSelected ? "text-text-primary" : "text-text-muted"
              )}
            >
              {option.icon}
            </span>
            <span className="flex-1">
              <span className="block text-sm font-semibold">{option.label}</span>
              <span className="mt-0.5 block text-xs text-text-muted">
                {option.description}
              </span>
            </span>
            {isSelected && (
              <Check size={18} className="shrink-0 text-text-primary" aria-hidden="true" />
            )}
          </button>
        );
      })}
    </div>
  );
}
