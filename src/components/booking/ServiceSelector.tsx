"use client";

import { useMemo, useState } from "react";
import { Check, ChevronRight } from "lucide-react";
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
        <div role="group" aria-label="Filter services" className="flex gap-2">
          {tabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(tab.id)}
                className={cn(
                  "min-h-11 rounded-full px-5 text-sm font-bold transition-colors",
                  active
                    ? "bg-text-primary text-bg-canvas"
                    : "card-elevated text-text-primary hover:bg-bg-surface-hover"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      <ul className="card-elevated divide-y divide-border-subtle overflow-hidden rounded-[var(--radius-card)]">
        {filtered.map((service) => {
          const isSelected = service.id === selectedId;
          return (
            <li key={service.id}>
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelect(service)}
                className={cn(
                  "flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-bg-surface-hover focus-visible:-outline-offset-2",
                  isSelected && "bg-bg-surface-hover"
                )}
              >
                <span className="min-w-0 flex-1">
                  <span className="type-card-title block break-words text-text-primary">
                    {service.service_name}
                  </span>
                  <span className="mt-0.5 block text-sm text-text-muted">
                    {formatDuration(service.duration_mins)}
                  </span>
                </span>
                <span className="shrink-0 text-base font-bold tabular-nums text-text-primary">
                  {formatCurrency(service.price)}
                </span>
                {isSelected ? (
                  <Check size={18} className="shrink-0 text-text-primary" aria-hidden="true" />
                ) : (
                  <ChevronRight size={18} className="shrink-0 text-text-muted" aria-hidden="true" />
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
