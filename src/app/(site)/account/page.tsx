"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { ChevronRight, LogOut, ShieldCheck, FileText, ClipboardList, Store } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { GoogleSignInButton } from "@/components/booking/GoogleSignInButton";
import { Button } from "@/components/ui/Button";

const ADMIN_LINK = { href: "/admin/dashboard", label: "Manage shop", icon: Store };

const LINKS = [
  { href: "/my-bookings", label: "My bookings", icon: ClipboardList },
  { href: "/privacy", label: "Privacy policy", icon: ShieldCheck },
  { href: "/terms", label: "Terms and data protection", icon: FileText },
];

export default function AccountPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [checked, setChecked] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [adminId, setAdminId] = useState<string | null>(null);
  const isAdmin = !!user && adminId === user.id;

  // Only decides whether to show the link. The admin pages check the role
  // again on the server.
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    createClient()
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()
      .then(({ data }) => {
        if (!cancelled && data?.role === "admin") setAdminId(user.id);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setChecked(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
        setChecked(true);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    setSigningOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    setUser(null);
    setSigningOut(false);
    router.refresh();
  };

  return (
    <main className="mx-auto max-w-2xl px-5 pb-32 pt-5 sm:px-6 sm:pb-16 sm:pt-10">
      <h1 className="type-greeting text-text-primary">Account</h1>

      <div className="mt-5 flex flex-col gap-4">
        {!checked && (
          <div className="card-elevated h-32 animate-pulse rounded-[var(--radius-card)]" />
        )}

        {checked && user && (
          <section className="card-elevated flex flex-col gap-4 rounded-[var(--radius-card)] p-5">
            <div className="min-w-0">
              <h2 className="type-card-title break-words text-text-primary">
                {user.user_metadata?.full_name ?? "Customer"}
              </h2>
              {user.email && (
                <p className="mt-0.5 break-words text-sm text-text-muted">
                  {user.email}
                </p>
              )}
            </div>
            <Button
              variant="secondary"
              disabled={signingOut}
              onClick={handleSignOut}
              className="w-full sm:w-auto sm:self-start"
            >
              <LogOut size={16} aria-hidden="true" />
              {signingOut ? "Signing out…" : "Sign out"}
            </Button>
          </section>
        )}

        {checked && !user && (
          <section className="card-elevated flex flex-col gap-4 rounded-[var(--radius-card)] p-5">
            <p className="text-sm leading-relaxed text-text-muted">
              Sign in with Google to see your bookings and have your details
              filled in. You can also book without signing in.
            </p>
            <GoogleSignInButton redirectTo="/account" />
          </section>
        )}

        <ul className="card-elevated divide-y divide-border-subtle overflow-hidden rounded-[var(--radius-card)]">
          {(isAdmin ? [ADMIN_LINK, ...LINKS] : LINKS).map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                className="flex min-h-14 items-center gap-3 px-4 text-sm font-bold text-text-primary transition-colors hover:bg-bg-surface-hover focus-visible:-outline-offset-2"
              >
                <Icon size={18} className="text-text-muted" aria-hidden="true" />
                <span className="flex-1">{label}</span>
                <ChevronRight size={18} className="text-text-muted" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
