"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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
      // Nudge server-side reconciliation, then read the booking back.
      if (reference) {
        await fetch(`/api/payments/verify?reference=${reference}`).catch(
          () => null
        );
      }

      const res = await fetch(`/api/bookings/${bookingId}`);
      const data = await res.json();
      if (id !== runId.current) return; // superseded by a newer check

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

      // Still held — the payment may still be settling. Wait and retry.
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
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="h-12 w-12 animate-pulse rounded-full bg-surface-charcoal" />
        <p className="text-muted-gray">Confirming your booking…</p>
      </div>
    );
  }

  if (state === "pending") {
    return (
      <div className="text-center">
        <Clock className="mx-auto mb-4 text-warning-amber" size={48} />
        <h1 className="font-display text-5xl text-neon-silver">
          We&apos;re still confirming this
        </h1>
        <p className="mt-2 text-sm text-muted-gray">
          Your payment or booking is taking longer than usual to confirm. If
          you were charged, it will appear on your booking shortly — otherwise
          your slot hold may have expired.
        </p>
        <div className="mt-6 flex flex-col gap-3">
          <Button size="lg" onClick={load} disabled={checking}>
            Check again
          </Button>
          <a
            href="/booking"
            className="text-sm text-savage-gold underline underline-offset-4"
          >
            Start a new booking
          </a>
        </div>
      </div>
    );
  }

  if (state === "failed") {
    return (
      <div className="text-center">
        <XCircle className="mx-auto mb-4 text-error-red" size={48} />
        <h1 className="font-display text-5xl text-neon-silver">
          This booking didn&apos;t go through
        </h1>
        <p className="mt-2 text-sm text-muted-gray">
          The payment failed or the slot hold expired. If money left your
          account, it will be reversed automatically — or message us on
          WhatsApp and we&apos;ll sort it out.
        </p>
        <a
          href="/booking"
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-savage-gold px-6 py-3 font-semibold text-void-black transition-colors hover:bg-gold-hover"
        >
          Try again
        </a>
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
    <div className="text-center">
      <CheckCircle2 className="mx-auto mb-4 text-success-green" size={48} />
      <h1 className="font-display text-5xl text-neon-silver">Booking confirmed</h1>
      <p className="mt-2 text-sm text-muted-gray">
        We&apos;ve got you down, see you then.
      </p>

      <div className="mt-6 rounded-xl border border-border-slate bg-surface-charcoal p-5 text-left">
        <p className="font-medium text-neon-silver">{booking.service.service_name}</p>
        <p className="mt-1 text-sm text-muted-gray">
          {formatDateTimeLabel(booking.appointment_timestamp)}
        </p>
        <p className="mt-2 font-mono text-lg font-semibold tabular-nums text-savage-gold">
          {formatCurrency(booking.service.price)}
        </p>
        <p className="mt-1 text-sm text-muted-gray">
          {booking.payment_method === "pay_online" ? "Paid online" : "Pay in person"}
        </p>
      </div>

      {whatsappLink && (
        <a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 block"
        >
          <Button size="lg" className="w-full">
            <MessageCircle size={18} />
            Message barber on WhatsApp
          </Button>
        </a>
      )}
    </div>
  );
}
