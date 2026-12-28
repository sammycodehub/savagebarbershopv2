"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Scissors, Sparkles, User } from "lucide-react";
import type { Service } from "@/types";
import { cn, formatCurrency } from "@/lib/utils";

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

  const tabs: {
    id: CategoryFilter;
    label: string;
    count: number;
    icon: typeof Scissors;
  }[] = [
    { id: "all", label: "All cuts", count: counts.all, icon: Scissors },
    { id: "adults", label: "Adults", count: counts.adults, icon: User },
    { id: "kids", label: "Kids", count: counts.kids, icon: Sparkles },
  ];

  return (
    <section id="services" className="bg-bg-canvas">
      <div className="mx-auto max-w-2xl px-5 py-6 sm:px-6 sm:py-10 lg:max-w-5xl">
        <div className="flex flex-col gap-1">
          <h2 className="type-heading text-text-primary">Services</h2>
          <p className="type-subtitle text-text-muted">
            Pick a cut and lock your chair.
          </p>
        </div>

        {hasBothCategories && (
          <div
            role="tablist"
            aria-label="Service categories"
            className="mt-5 grid grid-cols-3 gap-2.5"
          >
            {tabs.map(({ id, label, count, icon: Icon }) => {
              const active = filter === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setFilter(id);
                    setExpanded(false);
                  }}
                  className={cn(
                    "flex min-h-[76px] flex-col items-start justify-between rounded-[var(--radius-card)] p-3.5 text-left transition-colors",
                    active
                      ? "bg-text-primary text-bg-canvas shadow-[var(--shadow-card)]"
                      : "card-elevated text-text-primary hover:bg-bg-surface-hover"
                  )}
                >
                  <Icon
                    size={16}
                    className={active ? "text-bg-canvas" : "text-text-muted"}
                    aria-hidden="true"
                  />
                  <div>
                    <span className="block text-sm font-bold leading-tight">
                      {label}
                    </span>
                    <span
                      className={cn(
                        "block text-[11px] tabular-nums",
                        active ? "text-bg-canvas/75" : "text-text-muted"
                      )}
                    >
                      {count} {count === 1 ? "service" : "services"}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {visible.map((service) => (
            <div
              key={service.id}
              className="card-elevated flex items-center justify-between gap-4 rounded-[var(--radius-card)] px-4 py-4"
            >
              <div className="min-w-0">
                <h3 className="type-card-title text-text-primary">
                  {service.service_name}
                </h3>
                <p className="mt-1 text-sm font-medium tabular-nums text-text-muted">
                  {formatCurrency(service.price)}
                </p>
              </div>

              <Link
                href={`/booking?service=${service.id}`}
                className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-accent px-5 text-sm font-bold text-accent-foreground transition-colors hover:bg-accent-hover"
              >
                Book now
              </Link>
            </div>
          ))}
        </div>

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
