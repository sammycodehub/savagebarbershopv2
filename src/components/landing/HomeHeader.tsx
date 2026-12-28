"use client";

import { useState } from "react";
import Link from "next/link";
import type { OperatingHours } from "@/types";
import { DAY_LABELS, SHOP_TIMEZONE, formatTime12Hour } from "@/lib/utils";
import { Modal } from "@/components/ui/Modal";

function getAccraNowParts() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: SHOP_TIMEZONE,
    weekday: "short",
    hour: "numeric",
    minute: "numeric",
    hour12: false,
  }).formatToParts(new Date());

  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };

  const weekday = parts.find((p) => p.type === "weekday")?.value ?? "Sun";
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0) % 24;
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);

  return { dayOfWeek: weekdayMap[weekday] ?? 0, totalMins: hour * 60 + minute };
}

function getShopStatus(hours: OperatingHours[]) {
  if (hours.length === 0) return null;

  const { dayOfWeek, totalMins } = getAccraNowParts();
  const today = hours.find((h) => h.day_of_week === dayOfWeek);

  if (!today || today.is_closed) {
    return { isOpen: false, pillLabel: "Closed today" };
  }

  const [openH, openM] = today.open_time.split(":").map(Number);
  const [closeH, closeM] = today.close_time.split(":").map(Number);
  const openMins = openH * 60 + openM;
  const closeMins = closeH * 60 + closeM;

  const isOpen = totalMins >= openMins && totalMins < closeMins;
  const pillLabel = isOpen
    ? `Open, closes ${formatTime12Hour(today.close_time)}`
    : `Closed, opens ${formatTime12Hour(today.open_time)}`;

  return { isOpen, pillLabel, todayDow: dayOfWeek };
}

export function HomeHeader({ hours }: { hours: OperatingHours[] }) {
  const [open, setOpen] = useState(false);
  const status = getShopStatus(hours);
  const sortedHours = hours
    .slice()
    .sort((a, b) => a.day_of_week - b.day_of_week);

  return (
    <>
      <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-3 px-5 pt-[max(1.25rem,env(safe-area-inset-top))] sm:hidden lg:max-w-5xl">
        <Link
          href="/"
          className="font-display text-xl leading-none text-text-primary"
        >
          Savage Lifestyle
        </Link>

        {status && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="card-elevated inline-flex min-h-9 shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium text-text-primary transition-colors hover:bg-bg-surface-hover"
          >
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${
                status.isOpen ? "bg-status-open" : "bg-status-error"
              }`}
              aria-hidden="true"
            />
            <span className="tabular-nums">{status.pillLabel}</span>
          </button>
        )}
      </div>

      {/* Desktop subtle status pill row */}
      {status && (
        <div className="mx-auto hidden w-full max-w-2xl items-center justify-end px-6 pt-5 sm:flex lg:max-w-5xl">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="card-elevated inline-flex min-h-9 items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-text-primary transition-colors hover:bg-bg-surface-hover"
          >
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${
                status.isOpen ? "bg-status-open" : "bg-status-error"
              }`}
              aria-hidden="true"
            />
            <span className="tabular-nums">{status.pillLabel}</span>
          </button>
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Opening hours"
      >
        <div className="flex flex-col gap-2">
          {sortedHours.map((h) => {
            const isToday = status?.todayDow === h.day_of_week;
            return (
              <div
                key={h.id}
                className={`flex items-center justify-between gap-4 rounded-[var(--radius-input)] px-3 py-2.5 text-sm ${
                  isToday ? "bg-bg-surface-hover font-bold text-text-primary" : "text-text-muted"
                }`}
              >
                <span>
                  {DAY_LABELS[h.day_of_week]}
                  {isToday ? " (Today)" : ""}
                </span>
                <span className="tabular-nums text-text-primary">
                  {h.is_closed
                    ? "Closed"
                    : `${formatTime12Hour(h.open_time)} to ${formatTime12Hour(h.close_time)}`}
                </span>
              </div>
            );
          })}
          <p className="mt-2 text-xs text-text-muted">
            Times shown in Accra (GMT). Walk-ins are welcome during opening hours.
          </p>
        </div>
      </Modal>
    </>
  );
}
