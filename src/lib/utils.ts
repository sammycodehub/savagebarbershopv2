import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

/** Format a number as Ghanaian cedi currency, e.g. GHS 120.00 */
export function formatCurrency(amount: number, currency: string = "GHS") {
  return new Intl.NumberFormat("en-GH", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

/** Timezone for Savage Lifestyle Barber Shop (Accra, Ghana) */
export const SHOP_TIMEZONE = "Africa/Accra";

/** Format a "HH:mm" or "HH:mm:ss" time string as 12-hour AM/PM, e.g. "9:00 PM" */
export function formatTime12Hour(time: string): string {
  const [rawH, rawM] = time.split(":");
  const hour24 = Number(rawH);
  const minute = Number(rawM ?? 0);
  if (Number.isNaN(hour24) || Number.isNaN(minute)) return time;
  const period = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${String(minute).padStart(2, "0")} ${period}`;
}

/** Format an ISO timestamp as 12-hour AM/PM in Africa/Accra, e.g. "8:30 AM" */
export function formatIsoTime12Hour(isoString: string): string {
  const date = new Date(isoString);
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: SHOP_TIMEZONE,
  }).format(date);
}

/** Format an ISO timestamp into a friendly date + 12-hour time label in Africa/Accra */
export function formatDateTimeLabel(isoString: string) {
  const date = new Date(isoString);
  const datePart = new Intl.DateTimeFormat("en-GH", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    timeZone: SHOP_TIMEZONE,
  }).format(date);
  const timePart = formatIsoTime12Hour(isoString);
  return `${datePart}, ${timePart}`;
}

export function formatDuration(mins: number) {
  if (mins < 60) return `${mins} min`;
  const hours = Math.floor(mins / 60);
  const rest = mins % 60;
  return rest === 0 ? `${hours} hr` : `${hours} hr ${rest} min`;
}

/** Days of week labels matching Postgres's 0=Sunday convention used in operating_hours */
export const DAY_LABELS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

/** Format seconds remaining as mm:ss, used for the 10-minute hold countdown */
export function formatCountdown(totalSeconds: number) {
  const minutes = Math.max(0, Math.floor(totalSeconds / 60));
  const seconds = Math.max(0, totalSeconds % 60);
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}
