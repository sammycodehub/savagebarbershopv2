"use client";

import { useState, useSyncExternalStore } from "react";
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

// The home page is cached for 5 minutes, so open/closed is worked out in the
// browser. The snapshot changes once a minute.
function subscribeClock(onChange: () => void) {
  const id = window.setInterval(onChange, 15_000);
  return () => window.clearInterval(id);
}
const getMinute = () => Math.floor(Date.now() / 60_000);
const getServerMinute = () => null;

export function HomeHeader({ hours }: { hours: OperatingHours[] }) {
  const [open, setOpen] = useState(false);
  const minute = useSyncExternalStore(subscribeClock, getMinute, getServerMinute);
  const status = minute === null ? null : getShopStatus(hours);
  const sortedHours = hours
    .slice()
    .sort((a, b) => a.day_of_week - b.day_of_week);

  return (
    <>
      <div className="mx-auto flex min-h-11 w-full max-w-2xl items-center justify-between gap-3 px-5 pt-[max(0.75rem,env(safe-area-inset-top))] sm:justify-end sm:px-6 sm:pt-5 lg:max-w-5xl">
        <Link
          href="/"
          className="font-display inline-flex min-h-11 items-center text-xl leading-none text-text-primary sm:hidden"
        >
          Savage Lifestyle
        </Link>

        {status && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-haspopup="dialog"
            className="card-elevated inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-3.5 text-xs font-medium text-text-primary transition-colors hover:bg-bg-surface-hover"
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
