"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { OperatingHours } from "@/types";
import { DAY_LABELS, cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

export function OperatingHoursEditor({ hours }: { hours: OperatingHours[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(() => {
    const byDay = new Map(hours.map((h) => [h.day_of_week, h]));
    return Array.from({ length: 7 }, (_, day) => {
      const existing = byDay.get(day);
      return {
        day_of_week: day,
        open_time: existing?.open_time?.slice(0, 5) ?? "09:00",
        close_time: existing?.close_time?.slice(0, 5) ?? "18:00",
        is_closed: existing?.is_closed ?? false,
      };
    });
  });
  const [savingDay, setSavingDay] = useState<number | null>(null);

  const [result, setResult] = useState<{ day: number; ok: boolean } | null>(
    null
  );

  const updateRow = (day: number, patch: Partial<(typeof rows)[number]>) => {
    setResult(null);
    setRows((prev) =>
      prev.map((r) => (r.day_of_week === day ? { ...r, ...patch } : r))
    );
  };

  const saveRow = async (day: number) => {
    const row = rows.find((r) => r.day_of_week === day);
    if (!row) return;
    setSavingDay(day);
    const res = await fetch("/api/admin/hours", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(row),
    }).catch(() => null);
    setSavingDay(null);
    setResult({ day, ok: res?.ok ?? false });
    router.refresh();
  };

  return (
    <div className="flex flex-col divide-y divide-border-subtle rounded-[var(--radius-card)] border border-border-subtle bg-bg-surface">
      {rows.map((row) => (
        <div key={row.day_of_week} className="px-4 pb-3 pt-1">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-bold text-text-primary">
              {DAY_LABELS[row.day_of_week]}
            </span>
            {/* Small pill, with a full-size tap area around it */}
            <button
              type="button"
              aria-label={`${DAY_LABELS[row.day_of_week]} is ${row.is_closed ? "closed" : "open"}. Change`}
              onClick={() =>
                updateRow(row.day_of_week, { is_closed: !row.is_closed })
              }
              className="group -mr-1 inline-flex min-h-11 min-w-16 items-center justify-end rounded-full px-1"
            >
              <span
                className={cn(
                  "rounded-full border px-2.5 py-0.5 text-xs font-bold transition-colors",
                  row.is_closed
                    ? "border-status-error/40 bg-status-error/10 text-status-error"
                    : "border-status-open/40 bg-status-open/10 text-status-open"
                )}
              >
                {row.is_closed ? "Closed" : "Open"}
              </span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {row.is_closed ? (
              <p className="flex-1 text-sm text-text-muted">Closed all day</p>
            ) : (
              <>
                <input
                  type="time"
                  aria-label={`${DAY_LABELS[row.day_of_week]} opening time`}
                  value={row.open_time}
                  onChange={(e) =>
                    updateRow(row.day_of_week, { open_time: e.target.value })
                  }
                  className="min-h-11 min-w-[5.75rem] flex-1 rounded-[var(--radius-input)] border border-border-subtle bg-bg-canvas px-2 text-sm tabular-nums text-text-primary focus:border-accent-gold [&::-webkit-calendar-picker-indicator]:hidden"
                />
                <span className="text-sm text-text-muted">to</span>
                <input
                  type="time"
                  aria-label={`${DAY_LABELS[row.day_of_week]} closing time`}
                  value={row.close_time}
                  onChange={(e) =>
                    updateRow(row.day_of_week, { close_time: e.target.value })
                  }
                  className="min-h-11 min-w-[5.75rem] flex-1 rounded-[var(--radius-input)] border border-border-subtle bg-bg-canvas px-2 text-sm tabular-nums text-text-primary focus:border-accent-gold [&::-webkit-calendar-picker-indicator]:hidden"
                />
              </>
            )}

            <Button
              size="sm"
              variant="secondary"
              className="ml-auto shrink-0"
              onClick={() => saveRow(row.day_of_week)}
              disabled={savingDay === row.day_of_week}
            >
              {savingDay === row.day_of_week ? "Saving…" : "Save"}
            </Button>
          </div>

          {result?.day === row.day_of_week && (
            <p
              role="status"
              className={cn(
                "w-full text-sm",
                result.ok ? "text-status-open" : "text-status-error"
              )}
            >
              {result.ok ? "Saved." : "Not saved. Check your connection and try again."}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
