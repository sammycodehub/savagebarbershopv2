"use client";

import { useMemo, useState } from "react";
import { Check } from "lucide-react";
import type { Service } from "@/types";
import { cn, formatCurrency, formatDuration } from "@/lib/utils";

type CategoryFilter = "all" | "adults" | "kids";

function getServiceCategory(service: Service): "adults" | "kids" {
  const name = service.service_name.toLowerCase();
  if (name.includes("kid") || name.includes("child") || name.includes("boy")) {
    return "kids";
  }
  return "adults";
}

export function ServiceSelector({
  services,
  selectedId,
  onSelect,
}: {
  services: Service[];
  selectedId: number | null;
  onSelect: (service: Service) => void;
}) {
  const [filter, setFilter] = useState<CategoryFilter>("all");

  const hasBothCategories = useMemo(() => {
    const cats = new Set(services.map(getServiceCategory));
    return cats.has("adults") && cats.has("kids");
  }, [services]);

  const filtered = useMemo(() => {
    if (filter === "all") return services;
    return services.filter((s) => getServiceCategory(s) === filter);
  }, [services, filter]);

  const tabs: { id: CategoryFilter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "adults", label: "Adults" },
    { id: "kids", label: "Kids" },
  ];

  return (
    <div className="flex flex-col gap-4">
      {hasBothCategories && (
        <div
          role="tablist"
          aria-label="Service categories"
          className="no-scrollbar flex gap-2 overflow-x-auto pb-1"
        >
          {tabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={cn(
                  "min-h-11 shrink-0 rounded-full border px-4 text-sm font-semibold transition-colors",
                  active
                    ? "border-accent-gold bg-accent-gold text-bg-canvas"
                    : "border-border-dark bg-bg-surface text-text-on-dark hover:border-text-muted-dark"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {filtered.map((service) => {
          const isSelected = service.id === selectedId;
          return (
            <button
              key={service.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(service)}
              className={cn(
                "flex min-h-20 items-center justify-between gap-4 rounded-[var(--radius-card)] border p-4 text-left transition-colors",
                isSelected
                  ? "border-accent-gold bg-bg-surface-hover"
                  : "border-border-dark bg-bg-surface hover:border-text-muted-dark"
              )}
            >
              <div className="min-w-0">
                <p className="font-semibold text-text-on-dark">
                  {service.service_name}
                </p>
                <p className="mt-1 text-sm text-text-muted-dark">
                  {formatDuration(service.duration_mins)}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1.5">
                <span className="text-base font-bold tabular-nums text-text-on-dark">
                  {formatCurrency(service.price)}
                </span>
                {isSelected && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-accent-gold px-2.5 py-0.5 text-xs font-semibold text-bg-canvas">
                    <Check size={12} strokeWidth={2.5} aria-hidden="true" />
                    Selected
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
