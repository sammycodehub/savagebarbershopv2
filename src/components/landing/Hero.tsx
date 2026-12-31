import Image from "next/image";
import Link from "next/link";
import { TimeGreeting } from "@/components/landing/TimeGreeting";

export function Hero() {
  return (
    <section id="hero">
      <div className="mx-auto w-full max-w-2xl px-5 pb-2 pt-4 sm:grid sm:grid-cols-2 sm:items-center sm:gap-8 sm:px-6 sm:pt-6 lg:max-w-5xl">
        <div className="pb-5 sm:col-span-2 sm:pb-7">
          <TimeGreeting />
        </div>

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
            Fresh cuts, sharp finish.
          </h1>
          <p className="mt-2 text-base text-text-muted">
            Walk in or book online.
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
