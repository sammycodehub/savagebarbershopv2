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
      <p className="rounded-[var(--radius-card)] border border-border-dark bg-bg-surface p-5 text-sm text-text-muted-dark">
        No online transactions yet.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-[var(--radius-card)] border border-border-dark bg-bg-surface">
      <table className="w-full min-w-[560px] text-left text-sm">
        <thead className="border-b border-border-dark text-xs font-medium text-text-muted-dark">
          <tr>
            <th className="px-4 py-3 font-medium">Reference</th>
            <th className="px-4 py-3 font-medium">Date</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 text-right font-medium">Amount</th>
          </tr>
        </thead>
        <tbody>
          {payments.map((payment) => (
            <tr key={payment.id} className="border-t border-border-dark">
              <td className="px-4 py-3 text-xs tabular-nums text-text-on-dark">
                {payment.paystack_reference}
              </td>
              <td className="px-4 py-3 tabular-nums text-text-muted-dark">
                {formatDateTimeLabel(payment.created_at)}
              </td>
              <td className="px-4 py-3">
                <Badge tone={statusTone[payment.status]}>{payment.status}</Badge>
              </td>
              <td className="px-4 py-3 text-right font-semibold tabular-nums text-text-on-dark">
                {formatCurrency(payment.amount, payment.currency)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
