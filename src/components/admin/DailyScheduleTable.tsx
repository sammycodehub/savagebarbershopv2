import type { Booking, Service } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency, formatDateTimeLabel } from "@/lib/utils";

type BookingRow = Booking & { service: Service };

const statusTone = {
  held: "warning",
  confirmed: "success",
  completed: "neutral",
  cancelled: "error",
} as const;

export function DailyScheduleTable({ bookings }: { bookings: BookingRow[] }) {
  if (bookings.length === 0) {
    return (
      <p className="rounded-[var(--radius-card)] border border-border-dark bg-bg-surface p-5 text-sm text-text-muted-dark">
        No bookings scheduled. New confirmations will show up here as clients
        book online.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-[var(--radius-card)] border border-border-dark bg-bg-surface">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-border-dark text-xs font-medium text-text-muted-dark">
          <tr>
            <th className="px-4 py-3 font-medium">Time</th>
            <th className="px-4 py-3 font-medium">Client</th>
            <th className="px-4 py-3 font-medium">Service</th>
            <th className="px-4 py-3 font-medium">Payment</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 text-right font-medium">Price</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((booking) => (
            <tr key={booking.id} className="border-t border-border-dark">
              <td className="px-4 py-3 tabular-nums text-text-on-dark">
                {formatDateTimeLabel(booking.appointment_timestamp)}
              </td>
              <td className="px-4 py-3 text-text-on-dark">
                {booking.guest_name ?? "Registered client"}
              </td>
              <td className="px-4 py-3 text-text-muted-dark">
                {booking.service.service_name}
              </td>
              <td className="px-4 py-3 text-text-muted-dark">
                {booking.payment_method === "pay_online" ? "Online" : "In person"}
              </td>
              <td className="px-4 py-3">
                <Badge tone={statusTone[booking.status]}>{booking.status}</Badge>
              </td>
              <td className="px-4 py-3 text-right font-semibold tabular-nums text-text-on-dark">
                {formatCurrency(booking.service.price)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
