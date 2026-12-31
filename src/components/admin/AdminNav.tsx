"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { LayoutGrid, Scissors, CalendarClock, LogOut, Store } from "lucide-react";

const links = [
  { href: "/admin/dashboard", label: "Bookings", icon: LayoutGrid },
  { href: "/admin/dashboard/services", label: "Services", icon: Scissors },
  { href: "/admin/dashboard/schedule", label: "Hours", icon: CalendarClock },
];

export function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <nav
      aria-label="Admin"
      className="sticky top-0 z-40 border-b border-border-subtle bg-bg-canvas pt-[env(safe-area-inset-top)]"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-2 px-4 py-2 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/admin/dashboard"
            className="font-display inline-flex min-h-11 items-center text-xl text-text-primary"
          >
            Savage Admin
          </Link>
          <Link
            href="/account"
            className="ml-auto inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-bold text-text-muted transition-colors hover:text-text-primary"
          >
            <Store size={16} aria-hidden="true" />
            Shop
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-bold text-text-muted transition-colors hover:text-text-primary"
          >
            <LogOut size={16} aria-hidden="true" />
            Sign out
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full text-sm font-bold transition-colors",
                  active
                    ? "bg-accent text-accent-foreground"
                    : "card-elevated text-text-muted hover:text-text-primary"
                )}
              >
                <Icon size={16} aria-hidden="true" />
                {label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
