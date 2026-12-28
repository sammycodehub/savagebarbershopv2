"use client";

import { useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { SHOP_TIMEZONE } from "@/lib/utils";

function getGreeting(): string {
  const hourStr = new Intl.DateTimeFormat("en-US", {
    timeZone: SHOP_TIMEZONE,
    hour: "numeric",
    hour12: false,
  }).format(new Date());
  const hour = Number(hourStr) % 24;

  if (hour < 12) return "Good morning.";
  if (hour < 17) return "Good afternoon.";
  return "Good evening.";
}

export function Hero() {
  const greeting = useMemo(() => getGreeting(), []);

  return (
    <section id="hero" className="bg-bg-canvas">
      <div className="mx-auto w-full max-w-2xl px-5 pb-8 pt-6 sm:px-6 sm:pb-10 sm:pt-4 lg:max-w-5xl">
        <div className="mb-6">
          <h1 className="type-greeting text-text-primary">{greeting}</h1>
          <p className="type-subtitle mt-1 text-text-muted">
            What are we cutting today?
          </p>
        </div>

        <div className="relative overflow-hidden rounded-[var(--radius-card)] bg-[#050505] shadow-[var(--shadow-nav)] sm:grid sm:grid-cols-2 sm:items-center">
          <div className="relative min-h-[250px] w-full sm:order-2 sm:min-h-[300px]">
            <Image
              src="/images/hero-barber.jpg"
              alt="Barber giving a client a close haircut at Savage Lifestyle Barber Shop"
              fill
              priority
              sizes="(max-width: 639px) 100vw, 50vw"
              className="object-cover object-center"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/35 to-transparent sm:bg-gradient-to-r sm:from-[#050505] sm:via-[#050505]/25 sm:to-transparent"
              aria-hidden="true"
            />
          </div>

          <div className="relative z-10 -mt-16 flex flex-col items-start gap-3 px-5 pb-6 sm:order-1 sm:mt-0 sm:p-8">
            <h2 className="font-display text-2xl leading-tight text-[#F7F4EC] sm:text-3xl">
              Fresh cut, zero wait.
            </h2>
            <p className="max-w-xs text-sm leading-relaxed text-[#A8A49B]">
              Book your chair at Ablekuma Fan-Milk and pay online or at the shop.
            </p>
            <Link
              href="/booking"
              className="mt-1 inline-flex min-h-11 items-center justify-center rounded-full bg-accent px-6 text-sm font-bold text-accent-foreground transition-colors hover:bg-accent-hover"
            >
              Book now
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
