"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import type { Booking, Service } from "@/types";
import { createClient } from "@/lib/supabase/client";
import { GoogleSignInButton } from "@/components/booking/GoogleSignInButton";
import { cn, formatCurrency, formatDateTimeLabel } from "@/lib/utils";

type BookingRow = Booking & { service: Service | null };

const STATUS_LABELS: Record<Booking["status"], string> = {
  held: "Held",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
};

export default function MyBookingsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const supabase = createClient();

    const load = async () => {
      try {
        const { data: authData } = await supabase.auth.getUser();
        if (cancelled) return;

        setUser(authData.user);
        if (!authData.user) {
          setLoading(false);
          return;
        }

        const { data, error: queryError } = await supabase
          .from("bookings")
          .select("*, service:services(*)")
          .eq("customer_id", authData.user.id)
          .order("appointment_timestamp", { ascending: false });

        if (cancelled) return;

        if (queryError) {
          setError("Could not load your bookings right now.");
        } else {
          setBookings((data ?? []) as BookingRow[]);
        }
      } catch {
        if (!cancelled) setError("Could not load your bookings right now.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="mx-auto max-w-2xl px-4 pb-32 pt-8 sm:px-6 sm:pb-16 sm:pt-12">
      <h1 className="font-display text-5xl leading-none text-text-on-dark sm:text-6xl">
        My bookings
      </h1>
      <p className="mt-2 text-sm text-text-muted-dark">
        Your upcoming and past appointments saved to your account.
      </p>

      <div className="mt-6">
        {loading && (
          <div className="flex flex-col gap-3" aria-busy="true">
            <div className="h-24 animate-pulse rounded-[var(--radius-card)] border border-border-dark bg-bg-surface" />
            <div className="h-24 animate-pulse rounded-[var(--radius-card)] border border-border-dark bg-bg-surface" />
          </div>
        )}

        {!loading && !user && (
          <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-border-dark bg-bg-surface p-5">
            <p className="text-sm leading-relaxed text-text-muted-dark">
              Sign in with Google to view appointments linked to your account.
            </p>
            <GoogleSignInButton redirectTo="/my-bookings" />
          </div>
        )}

        {!loading && user && error && (
          <p
            role="alert"
            className="rounded-[var(--radius-card)] border border-status-error/40 bg-status-error/10 px-4 py-4 text-sm text-status-error"
          >
            {error}
          </p>
        )}

        {!loading && user && !error && bookings.length === 0 && (
          <div className="flex flex-col items-start gap-4 rounded-[var(--radius-card)] border border-border-dark bg-bg-surface p-5">
            <p className="text-sm text-text-muted-dark">
              You have no bookings yet.
            </p>
            <Link
              href="/booking"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-accent-gold px-6 text-sm font-semibold text-bg-canvas transition-colors hover:bg-accent-gold-hover"
            >
              Book a cut
            </Link>
          </div>
        )}

        {!loading && user && !error && bookings.length > 0 && (
          <div className="flex flex-col gap-3">
            {bookings.map((booking) => (
              <div
                key={booking.id}
                className="flex flex-col gap-2 rounded-[var(--radius-card)] border border-border-dark bg-bg-surface p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-text-on-dark">
                      {booking.service?.service_name ?? "Service"}
                    </p>
                    <p className="mt-0.5 text-sm text-text-muted-dark">
                      {formatDateTimeLabel(booking.appointment_timestamp)}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-3 py-1 text-xs font-semibold",
                      booking.status === "confirmed" &&
                        "bg-status-open/15 text-status-open",
                      booking.status === "held" &&
                        "bg-status-warning/15 text-status-warning",
                      booking.status === "completed" &&
                        "bg-bg-surface-hover text-text-on-dark",
                      booking.status === "cancelled" &&
                        "bg-status-error/15 text-status-error"
                    )}
                  >
                    {STATUS_LABELS[booking.status]}
                  </span>
                </div>

                <div className="flex items-center justify-between border-t border-border-dark pt-2.5 text-sm">
                  <span className="text-text-muted-dark">
                    {booking.payment_method === "pay_online"
                      ? "Pay online"
                      : "Pay in person"}
                  </span>
                  {booking.service && (
                    <span className="font-bold tabular-nums text-text-on-dark">
                      {formatCurrency(booking.service.price)}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
