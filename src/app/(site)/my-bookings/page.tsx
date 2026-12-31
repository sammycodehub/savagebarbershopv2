"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import type { Booking, Service } from "@/types";
import { createClient } from "@/lib/supabase/client";
import { GoogleSignInButton } from "@/components/booking/GoogleSignInButton";
import { Button } from "@/components/ui/Button";
import { cn, formatCurrency, formatDateTimeLabel } from "@/lib/utils";

type BookingRow = Booking & { service: Service | null };

const bookLink =
  "inline-flex min-h-11 items-center justify-center rounded-full bg-accent px-6 text-sm font-bold text-accent-foreground transition-colors hover:bg-accent-hover";

type Group = { upcoming: BookingRow[]; past: BookingRow[] };

/** A hold that ran out without being confirmed. */
function isExpiredHold(booking: BookingRow, now: number) {
  return (
    booking.status === "held" &&
    booking.held_until !== null &&
    new Date(booking.held_until).getTime() < now
  );
}

function groupBookings(bookings: BookingRow[], now: number): Group {
  const time = (b: BookingRow) => new Date(b.appointment_timestamp).getTime();
  const isUpcoming = (b: BookingRow) =>
    (b.status === "confirmed" || b.status === "held") &&
    !isExpiredHold(b, now) &&
    time(b) >= now;

  return {
    upcoming: bookings.filter(isUpcoming).sort((a, b) => time(a) - time(b)),
    past: bookings
      .filter((b) => !isUpcoming(b))
      .sort((a, b) => time(b) - time(a)),
  };
}

function statusFor(booking: BookingRow, now: number) {
  if (isExpiredHold(booking, now)) {
    return { label: "Expired", style: "bg-bg-surface-hover text-text-muted" };
  }
  switch (booking.status) {
    case "confirmed":
      return { label: "Confirmed", style: "bg-status-open/15 text-status-open" };
    case "held":
      return {
        label: "Not finished",
        style: "bg-status-warning/15 text-status-warning",
      };
    case "completed":
      return { label: "Completed", style: "bg-bg-surface-hover text-text-primary" };
    case "cancelled":
      return { label: "Cancelled", style: "bg-status-error/15 text-status-error" };
  }
}

function paymentLabel(booking: BookingRow) {
  if (booking.payment_method !== "pay_online") return "Pay at the shop";
  return booking.status === "confirmed" || booking.status === "completed"
    ? "Paid online"
    : "Online payment";
}

function BookingList({
  title,
  bookings,
  now,
}: {
  title: string;
  bookings: BookingRow[];
  now: number;
}) {
  if (bookings.length === 0) return null;

  return (
    <section>
      <h2 className="type-heading mb-3 text-text-primary">{title}</h2>
      <ul className="card-elevated divide-y divide-border-subtle rounded-[var(--radius-card)] px-4">
        {bookings.map((booking) => {
          const status = statusFor(booking, now);
          return (
            <li key={booking.id} className="py-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="type-card-title break-words text-text-primary">
                    {formatDateTimeLabel(booking.appointment_timestamp)}
                  </p>
                  <p className="mt-0.5 break-words text-sm text-text-muted">
                    {booking.service?.service_name ?? "Service"}
                  </p>
                </div>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-3 py-1 text-xs font-bold",
                    status.style
                  )}
                >
                  {status.label}
                </span>
              </div>
              <p className="mt-1 text-sm tabular-nums text-text-muted">
                {booking.service &&
                  `${formatCurrency(booking.service.price)}, `}
                {paymentLabel(booking)}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function MyBookingsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const supabase = createClient();

    const load = async () => {
      try {
        const { data: authData } = await supabase.auth.getUser();
        if (cancelled) return;

        if (!authData.user) {
          setUser(null);
          setBookings([]);
          setLoading(false);
          return;
        }

        const { data, error: queryError } = await supabase
          .from("bookings")
          .select("*, service:services(*)")
          .eq("customer_id", authData.user.id)
          .order("appointment_timestamp", { ascending: false });

        if (cancelled) return;

        // Set the user with the results, so a fresh sign-in does not flash
        // "no bookings" while they load.
        setUser(authData.user);
        if (queryError) {
          setError("Could not load your bookings right now.");
        } else {
          setError(null);
          setNow(Date.now());
          setBookings((data ?? []) as BookingRow[]);
        }
      } catch {
        if (!cancelled) setError("Could not load your bookings right now.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();

    // Signing in on this page does not remount it, so reload when it happens.
    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT") {
        // Deferred: calling Supabase inside this callback can deadlock.
        window.setTimeout(() => void load(), 0);
      }
    });

    return () => {
      cancelled = true;
      listener.subscription.unsubscribe();
    };
  }, []);

  const { upcoming, past } = groupBookings(bookings, now);

  return (
    <main className="mx-auto max-w-2xl px-5 pb-32 pt-5 sm:px-6 sm:pb-16 sm:pt-10">
      <h1 className="type-greeting text-text-primary">My bookings</h1>

      <div className="mt-5 flex flex-col gap-6">
        {loading && (
          <div className="flex flex-col gap-3" role="status" aria-label="Loading your bookings">
            <div className="card-elevated h-24 animate-pulse rounded-[var(--radius-card)]" />
            <div className="card-elevated h-24 animate-pulse rounded-[var(--radius-card)]" />
          </div>
        )}

        {!loading && !user && (
          <div className="card-elevated flex flex-col gap-4 rounded-[var(--radius-card)] p-5">
            <p className="text-sm leading-relaxed text-text-muted">
              Sign in with Google to see the bookings saved to your account.
            </p>
            <GoogleSignInButton redirectTo="/my-bookings" />
          </div>
        )}

        {!loading && user && error && (
          <div
            role="alert"
            className="flex flex-col items-start gap-3 rounded-[var(--radius-card)] border border-status-error/40 bg-status-error/10 p-4"
          >
            <p className="text-sm text-status-error">{error}</p>
            <Button variant="secondary" onClick={() => window.location.reload()}>
              Try again
            </Button>
          </div>
        )}

        {!loading && user && !error && bookings.length === 0 && (
          <div className="card-elevated flex flex-col items-start gap-4 rounded-[var(--radius-card)] p-5">
            <p className="text-sm text-text-muted">You have no bookings yet.</p>
            <Link href="/booking" className={bookLink}>
              Book a cut
            </Link>
          </div>
        )}

        {!loading && user && !error && bookings.length > 0 && (
          <>
            {upcoming.length === 0 && (
              <Link href="/booking" className={cn(bookLink, "self-start")}>
                Book a cut
              </Link>
            )}
            <BookingList title="Upcoming" bookings={upcoming} now={now} />
            <BookingList title="Past and cancelled" bookings={past} now={now} />
          </>
        )}
      </div>
    </main>
  );
}
