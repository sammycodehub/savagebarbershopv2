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

  const updateRow = (day: number, patch: Partial<(typeof rows)[number]>) => {
    setRows((prev) =>
      prev.map((r) => (r.day_of_week === day ? { ...r, ...patch } : r))
    );
  };

  const saveRow = async (day: number) => {
    const row = rows.find((r) => r.day_of_week === day);
    if (!row) return;
    setSavingDay(day);
    await fetch("/api/admin/hours", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(row),
    });
    setSavingDay(null);
    router.refresh();
  };

  return (
    <div className="flex flex-col divide-y divide-border-dark rounded-[var(--radius-card)] border border-border-dark bg-bg-surface">
      {rows.map((row) => (
        <div
          key={row.day_of_week}
          className="flex flex-wrap items-center gap-3 px-4 py-3"
        >
          <span className="w-24 shrink-0 text-sm font-medium text-text-on-dark">
            {DAY_LABELS[row.day_of_week]}
          </span>

          <button
            type="button"
            onClick={() =>
              updateRow(row.day_of_week, { is_closed: !row.is_closed })
            }
            className={cn(
              "min-h-9 rounded-full border px-3.5 text-xs font-semibold transition-colors",
              row.is_closed
                ? "border-status-error/40 bg-status-error/10 text-status-error"
                : "border-status-open/40 bg-status-open/10 text-status-open"
            )}
          >
            {row.is_closed ? "Closed" : "Open"}
          </button>

          {!row.is_closed && (
            <>
              <input
                type="time"
                value={row.open_time}
                onChange={(e) =>
                  updateRow(row.day_of_week, { open_time: e.target.value })
                }
                className="min-h-10 rounded-[var(--radius-input)] border border-border-dark bg-bg-canvas px-2.5 py-1.5 text-sm tabular-nums text-text-on-dark focus:border-accent-gold focus:outline-none"
              />
              <span className="text-text-muted-dark">to</span>
              <input
                type="time"
                value={row.close_time}
                onChange={(e) =>
                  updateRow(row.day_of_week, { close_time: e.target.value })
                }
                className="min-h-10 rounded-[var(--radius-input)] border border-border-dark bg-bg-canvas px-2.5 py-1.5 text-sm tabular-nums text-text-on-dark focus:border-accent-gold focus:outline-none"
              />
            </>
          )}

          <Button
            size="sm"
            variant="secondary"
            className="ml-auto"
            onClick={() => saveRow(row.day_of_week)}
            disabled={savingDay === row.day_of_week}
          >
            {savingDay === row.day_of_week ? "Saving..." : "Save"}
          </Button>
        </div>
      ))}
    </div>
  );
}
