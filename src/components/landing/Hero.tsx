import Link from "next/link";
import Image from "next/image";
import { ArrowDown, Scissors } from "lucide-react";

export function Hero() {
  return (
    <section
      id="hero"
      className="relative flex min-h-[92svh] items-end overflow-hidden"
    >
      <Image
        src="/images/hero-barber.jpg"
        alt="Barber giving a client a close shave at Savage Lifestyle Barber Shop"
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-void-black via-void-black/60 to-void-black/30"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-r from-void-black/80 via-void-black/30 to-transparent"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 pb-16 pt-32 sm:pb-20">
        <div className="flex items-center gap-3 text-savage-gold">
          <Scissors size={18} aria-hidden="true" />
          <span className="font-mono text-xs font-medium uppercase tracking-[0.25em]">
            Accra&apos;s premier barbershop
          </span>
        </div>

        <h1 className="font-display mt-5 text-[17vw] leading-[0.9] text-neon-silver sm:text-[13vw] lg:text-[9rem]">
          Savage
          <br />
          <span className="text-savage-gold">Lifestyle</span>
          <br />
          Barber Shop
        </h1>

        <div className="mt-8 flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-md text-base leading-relaxed text-neon-silver/80">
            Premium cuts, zero wait. Pick a service, lock in a time, and pay
            however suits you — your barber gets the booking on WhatsApp the
            moment you confirm.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/booking"
              className="inline-flex items-center justify-center rounded-full bg-savage-gold px-8 py-4 text-sm font-bold uppercase tracking-wider text-void-black transition-all hover:bg-gold-hover hover:shadow-[0_0_32px_-6px_rgba(212,175,55,0.7)]"
            >
              Book now
            </Link>
            <a
              href="#services"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-neon-silver/25 px-8 py-4 text-sm font-bold uppercase tracking-wider text-neon-silver transition-colors hover:border-savage-gold hover:text-savage-gold"
            >
              Services
              <ArrowDown size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
