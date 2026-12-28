import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Service } from "@/types";
import { formatCurrency, formatDuration } from "@/lib/utils";

export function ServicesList({ services }: { services: Service[] }) {
  if (services.length === 0) {
    return (
      <section id="services" className="mx-auto max-w-5xl px-6 py-24">
        <p className="text-muted-gray">
          Services aren&apos;t loaded yet. Once the CSV is synced from the
          Admin Dashboard, they&apos;ll show up here.
        </p>
      </section>
    );
  }

  return (
    <section id="services" className="mx-auto max-w-5xl px-6 py-24">
      <div className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs font-medium uppercase tracking-[0.3em] text-savage-gold">
            Services
          </p>
          <h2 className="font-display mt-3 text-6xl leading-none text-neon-silver sm:text-7xl">
            The menu
          </h2>
        </div>
        <p className="max-w-xs text-sm leading-relaxed text-muted-gray">
          Prices and durations sync straight from the shop&apos;s records —
          what you see here is what you&apos;ll pay. Tap a service to book it.
        </p>
      </div>

      <div className="border-t border-border-slate">
        {services.map((service, index) => (
          <Link
            key={service.id}
            href={`/booking?service=${service.id}`}
            className="group flex items-baseline gap-4 border-b border-border-slate py-5 transition-colors hover:bg-surface-charcoal/60 sm:gap-8 sm:px-4"
          >
            <span className="font-mono text-xs text-muted-gray/60">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-3xl leading-none text-neon-silver transition-colors group-hover:text-savage-gold sm:text-4xl">
                {service.service_name}
              </h3>
              {service.description && (
                <p className="mt-1.5 truncate text-sm text-muted-gray">
                  {service.description}
                </p>
              )}
              <p className="mt-1 font-mono text-xs uppercase tracking-wider text-muted-gray">
                {formatDuration(service.duration_mins)}
              </p>
            </div>
            <span className="hidden flex-1 border-b border-dotted border-border-slate sm:block" />
            <span className="font-mono text-xl font-semibold text-savage-gold">
              {formatCurrency(service.price)}
            </span>
            <ArrowUpRight
              size={20}
              className="shrink-0 text-muted-gray transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-savage-gold"
              aria-hidden="true"
            />
          </Link>
        ))}
      </div>
    </section>
  );
}
