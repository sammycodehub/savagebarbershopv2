"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import type { Booking, PaymentOption, Service } from "@/types";
import { createClient } from "@/lib/supabase/client";
import { CountdownTimer } from "@/components/booking/CountdownTimer";
import { GoogleSignInButton } from "@/components/booking/GoogleSignInButton";
import { PaymentMethodSelector } from "@/components/booking/PaymentMethodSelector";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { BookingSteps } from "@/components/booking/BookingSteps";
import { formatCurrency, formatDateTimeLabel } from "@/lib/utils";

type BookingWithService = Booking & { service: Service };
type FieldErrors = Partial<Record<"fullName" | "phoneNumber" | "email", string>>;

export function CheckoutForm({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const [booking, setBooking] = useState<BookingWithService | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [expired, setExpired] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentOption>("pay_in_person");

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const handleExpire = useCallback(() => setExpired(true), []);

  useEffect(() => {
    fetch(`/api/bookings/${bookingId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.error) setLoadError(data.error);
        else setBooking(data.booking);
      })
      .catch(() => setLoadError("Could not load your booking."));

    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      if (data.user) {
        setFullName(data.user.user_metadata?.full_name ?? data.user.email ?? "");
        setEmail(data.user.email ?? "");
      }
    });
  }, [bookingId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!booking || submitting) return;
    setFormError(null);

    const form = e.currentTarget as HTMLFormElement;
    const emailInput = form.elements.namedItem("email") as HTMLInputElement | null;
    const errors: FieldErrors = {};
    if (!user && !fullName.trim()) errors.fullName = "Enter your name.";
    if (!phoneNumber.trim()) {
      errors.phoneNumber = "Enter a phone number so we can reach you.";
    }
    if (paymentMethod === "pay_online") {
      if (!email.trim()) {
        errors.email = "Enter an email for your payment receipt.";
      } else if (emailInput && !emailInput.validity.valid) {
        errors.email = "Check the email address, for example name@example.com.";
      }
    }
    setFieldErrors(errors);
    const firstInvalid = Object.keys(errors)[0];
    if (firstInvalid) {
      (form.elements.namedItem(firstInvalid) as HTMLInputElement | null)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const patchRes = await fetch(`/api/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phoneNumber: phoneNumber.trim(),
          paymentMethod,
        }),
      });
      const patchData = await patchRes.json();
      if (!patchRes.ok) {
        setFormError(patchData.error ?? "Something went wrong. Please try again.");
        setSubmitting(false);
        return;
      }

      if (paymentMethod === "pay_in_person") {
        const confirmRes = await fetch(`/api/bookings/${bookingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ confirmPayInPerson: true }),
        });
        const confirmData = await confirmRes.json();
        if (!confirmRes.ok) {
          setFormError(confirmData.error ?? "Could not confirm your booking.");
          setSubmitting(false);
          return;
        }
        router.push(`/booking/success?booking=${bookingId}`);
        return;
      }

      const payRes = await fetch("/api/payments/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId,
          email: email.trim(),
          fullName: fullName.trim(),
          phoneNumber: phoneNumber.trim(),
        }),
      });
      const payData = await payRes.json();
      if (!payRes.ok) {
        setFormError(
          payData.error ?? "Could not start payment. Please try again."
        );
        setSubmitting(false);
        return;
      }
      window.location.href = payData.authorizationUrl;
    } catch {
      setFormError("Something went wrong. Please try again.");
      setSubmitting(false);
    }
  };

  if (loadError) {
    return (
      <div className="rounded-[var(--radius-card)] border border-border-subtle bg-bg-surface p-6 text-center">
        <p className="text-sm text-status-error">{loadError}</p>
        <Link
          href="/booking"
          className="mt-4 inline-flex min-h-11 items-center text-sm font-bold text-text-primary underline underline-offset-4"
        >
          Start a new booking
        </Link>
      </div>
    );
  }

  if (expired) {
    return (
      <div className="rounded-[var(--radius-card)] border border-border-subtle bg-bg-surface p-6 text-center">
        <p className="text-sm text-status-warning">
          Your 10-minute hold expired and the slot has been released.
        </p>
        <Link
          href="/booking"
          className="mt-4 inline-flex min-h-11 items-center text-sm font-bold text-text-primary underline underline-offset-4"
        >
          Choose another time
        </Link>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="flex flex-col gap-4" aria-busy="true">
        <div className="h-28 animate-pulse rounded-[var(--radius-card)] border border-border-subtle bg-bg-surface" />
        <div className="h-12 animate-pulse rounded-[var(--radius-input)] border border-border-subtle bg-bg-surface" />
        <div className="h-12 animate-pulse rounded-[var(--radius-input)] border border-border-subtle bg-bg-surface" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="type-greeting text-text-primary">Your details</h1>
        <div className="mt-4">
          <BookingSteps current={2} />
        </div>
      </div>

      <section
        aria-label="Your booking"
        className="card-elevated rounded-[var(--radius-card)] p-4"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="type-card-title break-words text-text-primary">
              {booking.service.service_name}
            </h2>
            <p className="mt-0.5 text-sm text-text-muted">
              {formatDateTimeLabel(booking.appointment_timestamp)}
            </p>
          </div>
          <p className="shrink-0 text-base font-bold tabular-nums text-text-primary">
            {formatCurrency(booking.service.price)}
          </p>
        </div>

        <div className="mt-3 border-t border-border-subtle pt-3">
          {booking.held_until && (
            <CountdownTimer
              heldUntil={booking.held_until}
              onExpire={handleExpire}
            />
          )}
          <Link
            href={`/booking?service=${booking.service_id}`}
            className="inline-flex min-h-11 items-center text-sm font-bold text-text-primary underline underline-offset-4"
          >
            Pick a different time
          </Link>
          <p className="text-xs text-text-muted">
            This time stays held until the timer ends, so it will not show in
            the list.
          </p>
        </div>
      </section>

      {!user && (
        <div className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-border-subtle bg-bg-surface p-4">
          <p className="text-sm text-text-muted">
            Sign in with Google to save this booking to your account, or enter
            your details below as a guest.
          </p>
          <GoogleSignInButton
            redirectTo={`/booking/checkout?booking=${bookingId}`}
            compact
          />
        </div>
      )}

      <form id="checkout-form" onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {!user && (
          <Input
            label="Full name"
            name="fullName"
            autoComplete="name"
            error={fieldErrors.fullName}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Kwame Mensah"
            required
          />
        )}
        <Input
          label="Phone number"
          name="phoneNumber"
          type="tel"
          autoComplete="tel"
          error={fieldErrors.phoneNumber}
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          placeholder="024 123 4567"
          required
        />

        <div className="mt-2 flex flex-col gap-3">
          <h2 className="text-sm font-bold text-text-primary">
            Payment method
          </h2>
          <PaymentMethodSelector
            value={paymentMethod}
            onChange={setPaymentMethod}
          />
        </div>

        {paymentMethod === "pay_online" && (
          <Input
            label="Email for payment receipt"
            name="email"
            type="email"
            autoComplete="email"
            spellCheck={false}
            error={fieldErrors.email}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
        )}

        {formError && (
          <p
            role="alert"
            className="rounded-[var(--radius-input)] border border-status-error/40 bg-status-error/10 px-4 py-3 text-sm text-status-error"
          >
            {formError}
          </p>
        )}

        <p className="text-xs leading-relaxed text-text-muted">
          By booking, you agree to our{" "}
          <Link href="/terms" target="_blank" className="text-text-primary underline underline-offset-4">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" target="_blank" className="text-text-primary underline underline-offset-4">
            Privacy policy
          </Link>
          .
        </p>

        {/* Sticky frosted-glass checkout bar */}
        <div className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2">
          <div className="glass-surface mx-auto flex max-w-2xl items-center justify-between gap-4 rounded-full px-4 py-2.5">
            <div className="min-w-0 pl-1">
              <p className="text-xs text-text-muted">Total</p>
              <p className="text-sm font-bold tabular-nums text-text-primary">
                {formatCurrency(booking.service.price)}
              </p>
            </div>
            <Button
              type="submit"
              size="md"
              disabled={submitting}
              className="shrink-0"
            >
              {submitting
                ? "Processing…"
                : paymentMethod === "pay_online"
                  ? "Pay with Paystack"
                  : "Confirm booking"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
