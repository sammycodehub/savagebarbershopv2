"use client";

import { Banknote, CreditCard } from "lucide-react";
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
              "flex min-h-16 items-start gap-3 rounded-[var(--radius-card)] border p-4 text-left transition-colors",
              isSelected
                ? "border-accent-gold bg-bg-surface-hover text-text-on-dark"
                : "border-border-dark bg-bg-surface text-text-on-dark hover:border-text-muted-dark"
            )}
          >
            <span
              className={cn(
                "mt-0.5 shrink-0",
                isSelected ? "text-accent-gold" : "text-text-muted-dark"
              )}
            >
              {option.icon}
            </span>
            <span>
              <span className="block text-sm font-semibold">{option.label}</span>
              <span className="mt-0.5 block text-xs text-text-muted-dark">
                {option.description}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
