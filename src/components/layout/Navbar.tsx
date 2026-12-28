"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Scissors } from "lucide-react";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b border-border-subtle bg-bg-canvas/95 pt-[env(safe-area-inset-top)] backdrop-blur-md",
        isHome && "hidden sm:block"
      )}
    >
      <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-5 sm:px-6 lg:max-w-5xl">
        <Link
          href="/"
          className="flex min-h-11 items-center gap-2.5 text-text-primary"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-input)] bg-accent text-accent-foreground">
            <Scissors size={16} aria-hidden="true" />
          </span>
          <span className="font-display text-xl leading-none text-text-primary">
            Savage Lifestyle
          </span>
        </Link>

        <nav className="hidden items-center gap-1 sm:flex" aria-label="Main">
          <Link
            href="/#services"
            className="inline-flex min-h-11 items-center px-3 text-sm font-medium text-text-muted transition-colors hover:text-text-primary"
          >
            Services
          </Link>
          <Link
            href="/#gallery"
            className="inline-flex min-h-11 items-center px-3 text-sm font-medium text-text-muted transition-colors hover:text-text-primary"
          >
            Gallery
          </Link>
          <Link
            href="/my-bookings"
            className="inline-flex min-h-11 items-center px-3 text-sm font-medium text-text-muted transition-colors hover:text-text-primary"
          >
            My bookings
          </Link>
          <Link
            href="/account"
            className="inline-flex min-h-11 items-center px-3 text-sm font-medium text-text-muted transition-colors hover:text-text-primary"
          >
            Account
          </Link>
          <Link
            href="/booking"
            className="ml-2 inline-flex min-h-11 items-center justify-center rounded-full bg-accent px-5 text-sm font-bold text-accent-foreground transition-colors hover:bg-accent-hover"
          >
            Book now
          </Link>
        </nav>
      </div>
    </header>
  );
}
