"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronRight } from "lucide-react";
import type { Service } from "@/types";
import { cn, formatCurrency, formatDuration } from "@/lib/utils";

type CategoryFilter = "all" | "adults" | "kids";

const INITIAL_VISIBLE = 6;

function getServiceCategory(service: Service): "adults" | "kids" {
  const name = service.service_name.toLowerCase();
  if (name.includes("kid") || name.includes("child") || name.includes("boy")) {
    return "kids";
  }
  return "adults";
}

export function ServicesList({ services }: { services: Service[] }) {
  const [filter, setFilter] = useState<CategoryFilter>("all");
  const [expanded, setExpanded] = useState(false);

  const counts = useMemo(() => {
    const adults = services.filter((s) => getServiceCategory(s) === "adults").length;
    const kids = services.filter((s) => getServiceCategory(s) === "kids").length;
    return { all: services.length, adults, kids };
  }, [services]);

  const hasBothCategories = counts.adults > 0 && counts.kids > 0;

  const filtered = useMemo(() => {
    if (filter === "all") return services;
    return services.filter((s) => getServiceCategory(s) === filter);
  }, [services, filter]);

  const visible = expanded ? filtered : filtered.slice(0, INITIAL_VISIBLE);
  const canToggle = filtered.length > INITIAL_VISIBLE;

  if (services.length === 0) {
    return (
      <section id="services" className="bg-bg-canvas">
        <div className="mx-auto max-w-2xl px-5 py-10 sm:px-6 lg:max-w-5xl">
          <h2 className="type-heading text-text-primary">Services</h2>
          <p className="mt-2 text-sm text-text-muted">
            Services are not loaded yet. Check back shortly or call the shop to
            book.
          </p>
        </div>
      </section>
    );
  }

  const tabs: { id: CategoryFilter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "adults", label: "Adults" },
    { id: "kids", label: "Kids" },
  ];

  return (
    <section id="services">
      <div className="mx-auto max-w-2xl px-5 py-8 sm:px-6 sm:py-10 lg:max-w-5xl">
        <h2 className="type-heading text-text-primary">Services and prices</h2>
        <p className="mt-1 text-sm text-text-muted">Tap a service to book it.</p>

        {hasBothCategories && (
          <div
            role="group"
            aria-label="Filter services"
            className="mt-4 flex gap-2"
          >
            {tabs.map(({ id, label }) => {
              const active = filter === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setFilter(id);
                    setExpanded(false);
                  }}
                  className={cn(
                    "min-h-11 rounded-full px-5 text-sm font-bold transition-colors",
                    active
                      ? "bg-text-primary text-bg-canvas"
                      : "card-elevated text-text-primary hover:bg-bg-surface-hover"
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}

        <ul className="card-elevated mt-4 divide-y divide-border-subtle overflow-hidden rounded-[var(--radius-card)]">
          {visible.map((service) => (
            <li key={service.id}>
              <Link
                href={`/booking?service=${service.id}`}
                className="flex min-h-16 items-center gap-3 px-4 py-3 transition-colors hover:bg-bg-surface-hover focus-visible:-outline-offset-2"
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
                <ChevronRight
                  size={18}
                  className="shrink-0 text-text-muted"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>

        {canToggle && (
          <div className="mt-5">
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="card-elevated inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-bold text-text-primary transition-colors hover:bg-bg-surface-hover"
            >
              {expanded
                ? "Show fewer services"
                : `Show all ${filtered.length} services`}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
