import { Phone } from "lucide-react";
import type { Booking, Service } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency, formatDateTimeLabel } from "@/lib/utils";

type BookingRow = Booking & { service: Service };

const STATUS = {
  held: { label: "On hold", tone: "warning" },
  confirmed: { label: "Confirmed", tone: "success" },
  completed: { label: "Completed", tone: "neutral" },
  cancelled: { label: "Cancelled", tone: "error" },
} as const;

export function DailyScheduleTable({
  bookings,
  empty,
}: {
  bookings: BookingRow[];
  empty: string;
}) {
  if (bookings.length === 0) {
    return (
      <p className="card-elevated rounded-[var(--radius-card)] p-4 text-sm text-text-muted">
        {empty}
      </p>
    );
  }

  return (
    <ul className="card-elevated divide-y divide-border-subtle rounded-[var(--radius-card)] px-4">
      {bookings.map((booking) => {
        const name =
          booking.guest_name ??
          booking.customer?.full_name ??
          "Registered client";
        const rawPhone = booking.guest_phone ?? booking.customer?.phone_number;
        // Walk-ins are saved with "N/A" as the phone number.
        const phone = rawPhone && rawPhone !== "N/A" ? rawPhone : null;
        const status = STATUS[booking.status];

        return (
          <li key={booking.id} className="py-3">
            <div className="flex items-start justify-between gap-3">
              <p className="type-card-title tabular-nums text-text-primary">
                {formatDateTimeLabel(booking.appointment_timestamp)}
              </p>
              <Badge tone={status.tone}>{status.label}</Badge>
            </div>
            <p className="mt-1 break-words text-sm font-bold text-text-primary">
              {name}
            </p>
            <p className="break-words text-sm text-text-muted">
              {booking.service.service_name},{" "}
              {formatCurrency(booking.service.price)},{" "}
              {booking.payment_method === "pay_online"
                ? "online"
                : "pay at the shop"}
            </p>
            {phone && (
              <a
                href={`tel:${phone.replace(/\s+/g, "")}`}
                className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-full border border-border-strong px-4 text-sm font-bold tabular-nums text-text-primary transition-colors hover:bg-bg-surface-hover"
              >
                <Phone size={16} aria-hidden="true" />
                {phone}
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}
