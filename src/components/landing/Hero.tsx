import Image from "next/image";
import Link from "next/link";
import type { Service } from "@/types";
import { formatCurrency } from "@/lib/utils";

export function Hero({ services }: { services: Service[] }) {
  const lowest = services.length
    ? Math.min(...services.map((s) => Number(s.price)))
    : null;

  return (
    <section id="hero">
      <div className="mx-auto w-full max-w-2xl px-5 pb-2 pt-4 sm:grid sm:grid-cols-2 sm:items-center sm:gap-8 sm:px-6 sm:pt-6 lg:max-w-5xl">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-card)] bg-bg-surface sm:order-2 sm:aspect-square">
          <Image
            src="/images/gallery/gallery-18.jpg"
            alt="Side view of a client with a sponge twist fade"
            fill
            priority
            sizes="(max-width: 639px) 100vw, 480px"
            className="object-cover object-[50%_30%]"
          />
        </div>

        <div className="mt-5 sm:order-1 sm:mt-0">
          <h1 className="type-greeting text-text-primary">
            Haircuts in Ablekuma Fan-Milk
          </h1>
          <p className="mt-2 text-base text-text-muted">
            {lowest !== null && (
              <span className="tabular-nums">From {formatCurrency(lowest)}. </span>
            )}
            Pay online or at the shop.
          </p>
          <Link
            href="/booking"
            className="mt-4 flex min-h-12 w-full items-center justify-center rounded-full bg-accent px-8 text-base font-bold text-accent-foreground transition-colors hover:bg-accent-hover sm:inline-flex sm:w-auto"
          >
            Book a cut
          </Link>
        </div>
      </div>
    </section>
  );
}
