"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calendar, ClipboardList, Home, User } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/booking", label: "Book", icon: Calendar },
  { href: "/my-bookings", label: "Bookings", icon: ClipboardList },
  { href: "/account", label: "Account", icon: User },
] as const;

const SPRING = { type: "spring" as const, stiffness: 420, damping: 26, mass: 0.9 };

export function BottomNav() {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  // Hide on booking steps and checkout so the sticky price/action bar replaces it cleanly.
  if (
    pathname === "/booking" ||
    pathname.startsWith("/booking/checkout")
  ) {
    return null;
  }

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 px-4 sm:hidden"
    >
      <div className="glass-surface mx-auto flex max-w-sm items-center justify-between gap-1 rounded-full p-1.5">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex min-h-12 flex-1 flex-col items-center justify-center rounded-full px-2 py-1.5 text-[11px] font-bold transition-colors",
                active
                  ? "text-accent-foreground"
                  : "text-text-muted hover:text-text-primary"
              )}
            >
              {active && (
                <motion.span
                  layoutId="bottom-nav-active-pill"
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full bg-accent"
                  transition={reduceMotion ? { duration: 0 } : SPRING}
                />
              )}
              <span className="relative flex flex-col items-center gap-0.5">
                <Icon
                  size={18}
                  strokeWidth={active ? 2.25 : 1.75}
                  aria-hidden="true"
                />
                <span>{label}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
