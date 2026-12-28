"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, MessageCircle, XCircle } from "lucide-react";
import type { Booking, Service } from "@/types";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { formatCurrency, formatDateTimeLabel } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

type BookingWithService = Booking & { service: Service };
type ViewState = "loading" | "confirmed" | "failed" | "pending";

const MAX_VERIFY_ATTEMPTS = 5;
const VERIFY_RETRY_MS = 3000;

export function SuccessView({
  bookingId,
  reference,
}: {
  bookingId: string;
  reference?: string;
}) {
  const [state, setState] = useState<ViewState>("loading");
  const [booking, setBooking] = useState<BookingWithService | null>(null);
  const [checking, setChecking] = useState(false);
  const runId = useRef(0);

  const load = useCallback(async () => {
    const id = ++runId.current;
    setChecking(true);

    for (let attempt = 0; attempt < MAX_VERIFY_ATTEMPTS; attempt++) {
      if (reference) {
        await fetch(`/api/payments/verify?reference=${reference}`).catch(
          () => null
        );
      }

      const res = await fetch(`/api/bookings/${bookingId}`);
      const data = await res.json();
      if (id !== runId.current) return;

      if (!res.ok) {
        setState("failed");
        setChecking(false);
        return;
      }

      setBooking(data.booking);

      if (data.booking.status === "confirmed") {
        setState("confirmed");
        setChecking(false);
        return;
      }
      if (data.booking.status === "cancelled") {
        setState("failed");
        setChecking(false);
        return;
      }

      if (attempt < MAX_VERIFY_ATTEMPTS - 1) {
        await new Promise((r) => setTimeout(r, VERIFY_RETRY_MS));
      }
    }

    setState("pending");
    setChecking(false);
  }, [bookingId, reference]);

  useEffect(() => {
    load();
    return () => {
      runId.current++;
    };
  }, [load]);

  if (state === "loading" || checking) {
    return (
      <div className="flex flex-col items-center gap-4 py-8 text-center">
        <div className="h-12 w-12 animate-pulse rounded-full bg-bg-surface" />
        <p className="text-sm text-text-muted-dark">Confirming your booking...</p>
      </div>
    );
  }

  if (state === "pending") {
    return (
      <div className="flex flex-col items-center text-center">
        <Clock className="mb-4 text-status-warning" size={44} aria-hidden="true" />
        <h1 className="font-display text-5xl leading-none text-text-on-dark">
          Still confirming
        </h1>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-text-muted-dark">
          Your booking or payment is taking longer than usual to settle. If you
          were charged, it will update shortly.
        </p>
        <div className="mt-6 flex w-full flex-col gap-3">
          <Button size="lg" onClick={load} disabled={checking} className="w-full">
            Check again
          </Button>
          <Link
            href="/booking"
            className="inline-flex min-h-11 items-center justify-center text-sm font-medium text-text-on-dark underline underline-offset-4"
          >
            Start a new booking
          </Link>
        </div>
      </div>
    );
  }

  if (state === "failed") {
    return (
      <div className="flex flex-col items-center text-center">
        <XCircle className="mb-4 text-status-error" size={44} aria-hidden="true" />
        <h1 className="font-display text-5xl leading-none text-text-on-dark">
          Booking did not go through
        </h1>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-text-muted-dark">
          The payment failed or the slot hold expired. If money left your
          account, it will be reversed or you can message us on WhatsApp.
        </p>
        <Link
          href="/booking"
          className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-accent-gold px-7 text-base font-semibold text-bg-canvas transition-colors hover:bg-accent-gold-hover"
        >
          Try again
        </Link>
      </div>
    );
  }

  if (!booking) return null;

  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_BUSINESS_NUMBER;
  const whatsappLink = whatsappNumber
    ? buildWhatsAppLink({
        customerName:
          booking.guest_name ??
          booking.customer?.full_name ??
          "Customer",
        phoneNumber:
          booking.guest_phone ?? booking.customer?.phone_number ?? "",
        serviceName: booking.service.service_name,
        dateTimeLabel: formatDateTimeLabel(booking.appointment_timestamp),
        totalPrice: booking.service.price,
        paymentStatus:
          booking.payment_method === "pay_online"
            ? "Paid Online"
            : "Pay in Person",
      })
    : null;

  return (
    <div className="flex flex-col items-center text-center">
      <CheckCircle2
        className="mb-4 text-status-open"
        size={44}
        aria-hidden="true"
      />
      <h1 className="font-display text-5xl leading-none text-text-on-dark">
        Booking confirmed
      </h1>
      <p className="mt-2 text-sm text-text-muted-dark">
        Your time is reserved. We will see you at the shop.
      </p>

      <div className="mt-6 w-full rounded-[var(--radius-card)] border border-border-dark bg-bg-surface p-5 text-left">
        <p className="text-lg font-semibold text-text-on-dark">
          {booking.service.service_name}
        </p>
        <p className="mt-1 text-sm text-text-muted-dark">
          {formatDateTimeLabel(booking.appointment_timestamp)}
        </p>
        <div className="mt-3 flex items-center justify-between border-t border-border-dark pt-3">
          <span className="text-sm text-text-muted-dark">
            {booking.payment_method === "pay_online"
              ? "Paid online"
              : "Pay in person"}
          </span>
          <span className="text-base font-bold tabular-nums text-text-on-dark">
            {formatCurrency(booking.service.price)}
          </span>
        </div>
      </div>

      <div className="mt-6 flex w-full flex-col gap-3">
        {whatsappLink && (
          <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
            <Button size="lg" className="w-full">
              <MessageCircle size={18} aria-hidden="true" />
              Message barber on WhatsApp
            </Button>
          </a>
        )}
        <Link
          href="/"
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-border-dark text-sm font-semibold text-text-on-dark transition-colors hover:bg-bg-surface"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}
