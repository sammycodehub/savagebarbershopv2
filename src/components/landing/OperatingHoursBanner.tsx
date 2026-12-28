import { ChevronDown } from "lucide-react";
import type { OperatingHours } from "@/types";
import { DAY_LABELS } from "@/lib/utils";

function getStatus(hours: OperatingHours[]) {
  const now = new Date();
  const today = hours.find((h) => h.day_of_week === now.getDay());

  if (!today || today.is_closed) {
    return { isOpen: false, label: "Closed today" };
  }

  const [openH, openM] = today.open_time.split(":").map(Number);
  const [closeH, closeM] = today.close_time.split(":").map(Number);
  const openMins = openH * 60 + openM;
  const closeMins = closeH * 60 + closeM;
  const nowMins = now.getHours() * 60 + now.getMinutes();

  const isOpen = nowMins >= openMins && nowMins < closeMins;
  const openLabel = today.open_time.slice(0, 5);
  const closeLabel = today.close_time.slice(0, 5);

  return {
    isOpen,
    label: isOpen
      ? `Open now, closes ${closeLabel}`
      : `Closed now, opens ${openLabel}`,
  };
}

export function OperatingHoursBanner({ hours }: { hours: OperatingHours[] }) {
  if (hours.length === 0) return null;

  const { isOpen, label } = getStatus(hours);

  return (
    <div className="border-b border-border-dark bg-bg-surface">
      <div className="mx-auto max-w-2xl px-4 py-2.5 sm:px-6 lg:max-w-5xl">
        <details className="group">
          <summary className="flex min-h-8 cursor-pointer list-none items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2 text-text-on-dark">
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  isOpen ? "bg-status-open" : "bg-status-error"
                }`}
                aria-hidden="true"
              />
              <span className="tabular-nums">{label}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-text-muted-dark group-hover:text-text-on-dark">
              Hours
              <ChevronDown
                size={14}
                className="transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
            </span>
          </summary>

          <div className="mt-3 grid gap-1.5 border-t border-border-dark pt-3 text-xs text-text-muted-dark sm:grid-cols-2 sm:gap-x-8">
            {hours
              .slice()
              .sort((a, b) => a.day_of_week - b.day_of_week)
              .map((h) => (
                <div key={h.id} className="flex justify-between gap-4">
                  <span>{DAY_LABELS[h.day_of_week]}</span>
                  <span className="tabular-nums text-text-on-dark">
                    {h.is_closed
                      ? "Closed"
                      : `${h.open_time.slice(0, 5)} to ${h.close_time.slice(0, 5)}`}
                  </span>
                </div>
              ))}
          </div>
        </details>
      </div>
    </div>
  );
}
