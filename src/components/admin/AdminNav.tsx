"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { LayoutGrid, Scissors, CalendarClock, LogOut } from "lucide-react";

const links = [
  { href: "/admin/dashboard", label: "Schedule", icon: LayoutGrid },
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
    <nav className="sticky top-0 z-40 border-b border-border-dark bg-bg-canvas pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-3 sm:gap-6">
          <Link
            href="/admin/dashboard"
            className="font-display text-2xl leading-none tracking-wide text-text-on-dark"
          >
            Savage Admin
          </Link>
          <div className="flex flex-wrap gap-1.5">
            {links.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-accent-gold text-bg-canvas"
                      : "border border-border-dark bg-bg-surface text-text-muted-dark hover:text-text-on-dark"
                  )}
                >
                  <Icon size={15} aria-hidden="true" />
                  {label}
                </Link>
              );
            })}
          </div>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-text-muted-dark transition-colors hover:bg-bg-surface hover:text-text-on-dark"
        >
          <LogOut size={15} aria-hidden="true" />
          Sign out
        </button>
      </div>
    </nav>
  );
}
