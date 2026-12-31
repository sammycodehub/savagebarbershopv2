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

const primaryLink =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-accent px-7 text-base font-bold text-accent-foreground transition-colors hover:bg-accent-hover";
const secondaryLink =
  "inline-flex min-h-12 items-center justify-center rounded-full border border-border-strong px-7 text-sm font-bold text-text-primary transition-colors hover:bg-bg-surface-hover";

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

      // A dropped connection or server error must not end the loop or leave
      // the screen on "Confirming", so treat it as "no answer yet".
      const res = await fetch(`/api/bookings/${bookingId}`).catch(() => null);
      const data = res ? await res.json().catch(() => null) : null;
      if (id !== runId.current) return;

      if (res?.status === 404) {
        setState("failed");
        setChecking(false);
        return;
      }

      if (!res?.ok || !data?.booking) {
        if (attempt < MAX_VERIFY_ATTEMPTS - 1) {
          await new Promise((r) => setTimeout(r, VERIFY_RETRY_MS));
        }
        continue;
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
  const run = runId;
  const timer = setTimeout(load, 0);
  return () => {
    clearTimeout(timer);
    run.current++;
  };
}, [load]);

  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_BUSINESS_NUMBER;
  const askLink = whatsappNumber ? `https://wa.me/${whatsappNumber}` : null;

  if (state === "loading" || checking) {
    return (
      <div role="status" className="flex flex-col items-center gap-4 py-8 text-center">
        <div
          className="h-12 w-12 animate-pulse rounded-full bg-bg-surface-hover"
          aria-hidden="true"
        />
        <p className="text-sm text-text-muted">Confirming your booking…</p>
      </div>
    );
  }

  if (state === "pending") {
    return (
      <div className="flex flex-col items-center text-center">
        <Clock className="mb-3 text-status-warning" size={44} aria-hidden="true" />
        <h1 className="type-greeting text-text-primary">Not confirmed yet</h1>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-text-muted">
          We could not confirm your booking. Check your connection and try
          again. If you have already paid, do not pay a second time.
        </p>
        <div className="mt-6 flex w-full flex-col gap-3">
          <Button size="lg" onClick={load} disabled={checking} className="w-full">
            Check again
          </Button>
          {askLink && (
            <a
              href={askLink}
              target="_blank"
              rel="noopener noreferrer"
              className={secondaryLink}
            >
              Message the shop on WhatsApp
            </a>
          )}
        </div>
      </div>
    );
  }

  if (state === "failed") {
    return (
      <div className="flex flex-col items-center text-center">
        <XCircle className="mb-3 text-status-error" size={44} aria-hidden="true" />
        <h1 className="type-greeting text-text-primary">
          Booking did not go through
        </h1>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-text-muted">
          The payment failed or the slot hold expired. If money left your
          account, message the shop before booking again.
        </p>
        <div className="mt-6 flex w-full flex-col gap-3">
          <Link href="/booking" className={primaryLink}>
            Try again
          </Link>
          {askLink && (
            <a
              href={askLink}
              target="_blank"
              rel="noopener noreferrer"
              className={secondaryLink}
            >
              Message the shop on WhatsApp
            </a>
          )}
        </div>
      </div>
    );
  }

  if (!booking) return null;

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
        className="mb-3 text-status-open"
        size={44}
        aria-hidden="true"
      />
      <h1 className="type-greeting text-text-primary">Booking confirmed</h1>
      <p className="mt-1 text-sm text-text-muted">
        Your time is reserved. We will see you at the shop.
      </p>

      <dl className="card-elevated mt-5 w-full divide-y divide-border-subtle rounded-[var(--radius-card)] px-4 text-left text-sm">
        {[
          ["Service", booking.service.service_name],
          ["When", formatDateTimeLabel(booking.appointment_timestamp)],
          ["Price", formatCurrency(booking.service.price)],
          [
            "Payment",
            booking.payment_method === "pay_online"
              ? "Paid online"
              : "Pay at the shop",
          ],
        ].map(([term, value]) => (
          <div key={term} className="flex justify-between gap-4 py-3">
            <dt className="text-text-muted">{term}</dt>
            <dd className="min-w-0 break-words text-right font-bold tabular-nums text-text-primary">
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-5 flex w-full flex-col gap-3">
        {whatsappLink && (
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className={primaryLink}
          >
            <MessageCircle size={18} aria-hidden="true" />
            Message barber on WhatsApp
          </a>
        )}
        <Link href="/" className={secondaryLink}>
          Back to home
        </Link>
      </div>
    </div>
  );
}
