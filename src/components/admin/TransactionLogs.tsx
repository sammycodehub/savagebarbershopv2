import type { Payment } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency, formatDateTimeLabel } from "@/lib/utils";

const statusTone = {
  pending: "warning",
  success: "success",
  failed: "error",
  abandoned: "neutral",
} as const;

export function TransactionLogs({ payments }: { payments: Payment[] }) {
  if (payments.length === 0) {
    return (
      <p className="rounded-[var(--radius-card)] border border-border-subtle bg-bg-surface p-5 text-sm text-text-muted">
        No online transactions yet.
      </p>
    );
  }

  return (
    <ul className="card-elevated divide-y divide-border-subtle rounded-[var(--radius-card)] px-4">
      {payments.map((payment) => (
        <li key={payment.id} className="py-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-bold tabular-nums text-text-primary">
              {formatCurrency(payment.amount, payment.currency)}
            </p>
            <Badge tone={statusTone[payment.status]}>{payment.status}</Badge>
          </div>
          <p className="mt-0.5 text-sm text-text-muted">
            {formatDateTimeLabel(payment.created_at)}
          </p>
          <p className="break-all text-xs text-text-muted">
            {payment.paystack_reference}
          </p>
        </li>
      ))}
    </ul>
  );
}
