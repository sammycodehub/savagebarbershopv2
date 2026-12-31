"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn, formatIsoTime12Hour, SHOP_TIMEZONE } from "@/lib/utils";

const PERIODS = [
  { label: "Morning", from: 0, to: 12 },
  { label: "Afternoon", from: 12, to: 17 },
  { label: "Evening", from: 17, to: 24 },
];

function shopHour(iso: string) {
  return Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: SHOP_TIMEZONE,
      hour: "2-digit",
      hourCycle: "h23",
    }).format(new Date(iso))
  );
}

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
  const [retries, setRetries] = useState(0);

  const activeMonthLabel = useMemo(() => {
    const match = days.find((d) => d.toISOString().slice(0, 10) === selectedDate);
    return (match ?? days[0]).toLocaleDateString("en-GH", {
      timeZone: SHOP_TIMEZONE,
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
  }, [serviceId, selectedDate, requestKey, reloadKey, retries]);

  const isCurrent = result?.key === requestKey;
  const loading = !isCurrent;
  const slots = isCurrent ? result.slots : [];
  const error = isCurrent ? result.error : null;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm font-bold text-text-primary">{activeMonthLabel}</p>

      <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-1 sm:-mx-6 sm:px-6">
        {days.map((day, i) => {
          const value = day.toISOString().slice(0, 10);
          const isSelected = value === selectedDate;
          return (
            <button
              key={value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelectedDate(value)}
              className={cn(
                "flex min-h-16 min-w-16 shrink-0 flex-col items-center justify-center rounded-[var(--radius-card)] border px-2 py-2 transition-colors",
                isSelected
                  ? "border-accent bg-accent text-accent-foreground"
                  : "border-border-subtle bg-bg-surface text-text-primary hover:border-border-strong"
              )}
            >
              <span className="text-xs font-medium">
                {i === 0
                  ? "Today"
                  : day.toLocaleDateString("en-GH", {
                      timeZone: SHOP_TIMEZONE,
                      weekday: "short",
                    })}
              </span>
              <span className="mt-0.5 text-lg font-bold tabular-nums">
                {day.toLocaleDateString("en-GH", {
                  timeZone: SHOP_TIMEZONE,
                  day: "numeric",
                })}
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
              className="h-11 animate-pulse rounded-full border border-border-subtle bg-bg-surface"
            />
          ))}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-status-error/40 bg-status-error/10 p-4"
        >
          <p className="text-sm text-status-error">{error}</p>
          <Button
            size="lg"
            className="w-full"
            onClick={() => {
              setResult(null);
              setRetries((n) => n + 1);
            }}
          >
            Try again
          </Button>
        </div>
      )}

      {!loading && !error && slots.length === 0 && (
        <p className="rounded-[var(--radius-card)] border border-border-subtle bg-bg-surface px-4 py-5 text-sm text-text-muted">
          No open slots on this date. Pick another day above.
        </p>
      )}

      {!loading &&
        !error &&
        PERIODS.map((period) => {
          const periodSlots = slots.filter((slot) => {
            const hour = shopHour(slot);
            return hour >= period.from && hour < period.to;
          });
          if (periodSlots.length === 0) return null;

          return (
            <div key={period.label}>
              <h3 className="mb-2 text-sm font-medium text-text-muted">
                {period.label}
              </h3>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {periodSlots.map((slot) => {
                  const isSelected = slot === selectedSlot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => onSelectSlot(slot)}
                      className={cn(
                        "min-h-11 rounded-full border px-2 text-sm font-bold tabular-nums transition-colors",
                        isSelected
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-border-subtle bg-bg-surface text-text-primary hover:border-border-strong"
                      )}
                    >
                      {formatIsoTime12Hour(slot)}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
    </div>
  );
}
