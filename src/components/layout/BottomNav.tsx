"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calendar, ClipboardList, Home, User } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/booking", label: "Book", icon: Calendar },
  { href: "/my-bookings", label: "Bookings", icon: ClipboardList },
  { href: "/account", label: "Account", icon: User },
] as const;

export function BottomNav() {
  const pathname = usePathname();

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
                "flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-2 py-1.5 text-[11px] font-bold transition-colors",
                active
                  ? "bg-accent text-accent-foreground"
                  : "text-text-muted hover:text-text-primary"
              )}
            >
              <Icon size={18} strokeWidth={active ? 2.25 : 1.75} aria-hidden="true" />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
