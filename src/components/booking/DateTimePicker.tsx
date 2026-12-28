"use client";

import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";

function nextDays(count: number) {
  return Array.from({ length: count }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });
}

interface FetchResult {
  key: string;
  slots: string[];
  error: string | null;
}

export function DateTimePicker({
  serviceId,
  selectedSlot,
  onSelectSlot,
  reloadKey = 0,
}: {
  serviceId: number;
  selectedSlot: string | null;
  onSelectSlot: (isoString: string) => void;
  reloadKey?: number;
}) {
  const days = useMemo(() => nextDays(14), []);
  const [selectedDate, setSelectedDate] = useState(
    days[0].toISOString().slice(0, 10)
  );
  const requestKey = `${serviceId}:${selectedDate}`;
  const [result, setResult] = useState<FetchResult | null>(null);
  const [showSkeleton, setShowSkeleton] = useState(false);

  const activeMonthLabel = useMemo(() => {
    const match = days.find((d) => d.toISOString().slice(0, 10) === selectedDate);
    return (match ?? days[0]).toLocaleDateString("en-GH", {
      month: "long",
      year: "numeric",
    });
  }, [days, selectedDate]);

  useEffect(() => {
    let cancelled = false;
    const skeletonTimer = window.setTimeout(() => {
      if (!cancelled) setShowSkeleton(true);
    }, 300);

    fetch(`/api/availability?serviceId=${serviceId}&date=${selectedDate}`)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        window.clearTimeout(skeletonTimer);
        setShowSkeleton(false);
        setResult({
          key: requestKey,
          slots: data.slots ?? [],
          error: data.error ?? null,
        });
      })
      .catch(() => {
        if (!cancelled) {
          window.clearTimeout(skeletonTimer);
          setShowSkeleton(false);
          setResult({
            key: requestKey,
            slots: [],
            error:
              "Could not load available times. Check your connection and try again.",
          });
        }
      });

    return () => {
      cancelled = true;
      window.clearTimeout(skeletonTimer);
    };
  }, [serviceId, selectedDate, requestKey, reloadKey]);

  const isCurrent = result?.key === requestKey;
  const loading = !isCurrent;
  const slots = isCurrent ? result.slots : [];
  const error = isCurrent ? result.error : null;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-text-on-dark">
          {activeMonthLabel}
        </span>
        <span className="text-xs text-text-muted-dark">
          Only open times shown
        </span>
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {days.map((day) => {
          const value = day.toISOString().slice(0, 10);
          const isSelected = value === selectedDate;
          return (
            <button
              key={value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelectedDate(value)}
              className={cn(
                "flex min-h-16 min-w-[60px] shrink-0 flex-col items-center justify-center rounded-full border px-3 py-2 transition-colors",
                isSelected
                  ? "border-accent-gold bg-accent-gold text-bg-canvas"
                  : "border-border-dark bg-bg-surface text-text-on-dark hover:border-text-muted-dark"
              )}
            >
              <span
                className={cn(
                  "text-[11px] font-medium",
                  isSelected ? "text-bg-canvas/80" : "text-text-muted-dark"
                )}
              >
                {day.toLocaleDateString("en-GH", { weekday: "short" })}
              </span>
              <span className="mt-0.5 text-base font-bold tabular-nums">
                {day.getDate()}
              </span>
            </button>
          );
        })}
      </div>

      {loading && showSkeleton && (
        <div
          className="grid grid-cols-3 gap-2.5 sm:grid-cols-4"
          aria-busy="true"
          aria-label="Loading available times"
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-11 animate-pulse rounded-full border border-border-dark bg-bg-surface"
            />
          ))}
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-[var(--radius-input)] border border-status-error/40 bg-status-error/10 px-4 py-3 text-sm text-status-error"
        >
          {error}
        </p>
      )}

      {!loading && !error && slots.length === 0 && (
        <p className="rounded-[var(--radius-card)] border border-border-dark bg-bg-surface px-4 py-5 text-sm text-text-muted-dark">
          No open slots on this date. Pick another day above.
        </p>
      )}

      {!loading && !error && slots.length > 0 && (
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
          {slots.map((slot) => {
            const isSelected = slot === selectedSlot;
            const time = new Date(slot).toLocaleTimeString("en-GH", {
              hour: "numeric",
              minute: "2-digit",
              hour12: true,
            });
            return (
              <button
                key={slot}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectSlot(slot)}
                className={cn(
                  "min-h-11 rounded-full border px-3 py-2 text-sm font-semibold tabular-nums transition-colors",
                  isSelected
                    ? "border-accent-gold bg-accent-gold text-bg-canvas"
                    : "border-border-dark bg-bg-surface text-text-on-dark hover:border-text-muted-dark"
                )}
              >
                {time}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
