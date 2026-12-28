"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { ChevronRight, LogOut, ShieldCheck, FileText, ClipboardList } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { GoogleSignInButton } from "@/components/booking/GoogleSignInButton";
import { Button } from "@/components/ui/Button";

export default function AccountPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [checked, setChecked] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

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
    <main className="mx-auto max-w-2xl px-4 pb-32 pt-8 sm:px-6 sm:pb-16 sm:pt-12">
      <h1 className="font-display text-5xl leading-none text-text-on-dark sm:text-6xl">
        Account
      </h1>

      <div className="mt-6 flex flex-col gap-4">
        {!checked && (
          <div className="h-32 animate-pulse rounded-[var(--radius-card)] border border-border-dark bg-bg-surface" />
        )}

        {checked && user && (
          <section className="flex flex-col gap-5 rounded-[var(--radius-card)] border border-border-dark bg-bg-surface p-5">
            <div>
              <p className="text-xs font-medium text-text-muted-dark">
                Signed in with Google
              </p>
              <p className="mt-1 text-lg font-semibold text-text-on-dark">
                {user.user_metadata?.full_name ?? "Customer"}
              </p>
              {user.email && (
                <p className="mt-0.5 text-sm text-text-muted-dark">
                  {user.email}
                </p>
              )}
            </div>

            <Button
              variant="secondary"
              size="md"
              disabled={signingOut}
              onClick={handleSignOut}
              className="w-full sm:w-auto"
            >
              <LogOut size={16} aria-hidden="true" />
              {signingOut ? "Signing out..." : "Sign out"}
            </Button>
          </section>
        )}

        {checked && !user && (
          <section className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-border-dark bg-bg-surface p-5">
            <div>
              <h2 className="text-lg font-semibold text-text-on-dark">
                Sign in with Google
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-text-muted-dark">
                Sign in to view your past and upcoming bookings and prefill your
                checkout details. You can still browse and book as a guest.
              </p>
            </div>
            <GoogleSignInButton redirectTo="/account" />
          </section>
        )}

        <section className="overflow-hidden rounded-[var(--radius-card)] border border-border-dark bg-bg-surface">
          <Link
            href="/my-bookings"
            className="flex min-h-14 items-center justify-between gap-3 border-b border-border-dark px-4 py-3 text-sm font-medium text-text-on-dark transition-colors hover:bg-bg-surface-hover"
          >
            <span className="flex items-center gap-3">
              <ClipboardList
                size={18}
                className="text-accent-gold"
                aria-hidden="true"
              />
              My bookings
            </span>
            <ChevronRight size={18} className="text-text-muted-dark" aria-hidden="true" />
          </Link>

          <Link
            href="/privacy"
            className="flex min-h-14 items-center justify-between gap-3 border-b border-border-dark px-4 py-3 text-sm font-medium text-text-on-dark transition-colors hover:bg-bg-surface-hover"
          >
            <span className="flex items-center gap-3">
              <ShieldCheck
                size={18}
                className="text-accent-gold"
                aria-hidden="true"
              />
              Privacy policy
            </span>
            <ChevronRight size={18} className="text-text-muted-dark" aria-hidden="true" />
          </Link>

          <Link
            href="/terms"
            className="flex min-h-14 items-center justify-between gap-3 px-4 py-3 text-sm font-medium text-text-on-dark transition-colors hover:bg-bg-surface-hover"
          >
            <span className="flex items-center gap-3">
              <FileText
                size={18}
                className="text-accent-gold"
                aria-hidden="true"
              />
              Terms and data protection
            </span>
            <ChevronRight size={18} className="text-text-muted-dark" aria-hidden="true" />
          </Link>
        </section>
      </div>
    </main>
  );
}
