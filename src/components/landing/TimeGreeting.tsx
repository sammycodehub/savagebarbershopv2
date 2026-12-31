"use client";

import { useSyncExternalStore } from "react";
import { SHOP_TIMEZONE } from "@/lib/utils";

function getAccraHour() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: SHOP_TIMEZONE,
    hour: "numeric",
    hour12: false,
  }).formatToParts(new Date());
  return (Number(parts.find((p) => p.type === "hour")?.value ?? 0) + 24) % 24;
}

function greetingForHour(hour: number) {
  if (hour < 12) return "Good morning.";
  if (hour < 17) return "Good afternoon.";
  return "Good evening.";
}

// The home page is cached, so the greeting is worked out in the browser.
// The snapshot changes once a minute so it stays correct around midday.
function subscribeClock(onChange: () => void) {
  const id = window.setInterval(onChange, 15_000);
  return () => window.clearInterval(id);
}
const getMinute = () => Math.floor(Date.now() / 60_000);
const getServerMinute = () => null;

export function TimeGreeting() {
  const minute = useSyncExternalStore(subscribeClock, getMinute, getServerMinute);
  const greeting = minute === null ? null : greetingForHour(getAccraHour());

  return (
    <div>
      <p className="type-greeting text-text-primary">
        <span
          key={greeting ?? "pending"}
          className={
            greeting ? "greeting-in inline-block" : "invisible inline-block"
          }
        >
          {greeting ?? " "}
        </span>
      </p>
      <p className="type-subtitle mt-1.5 text-text-muted">
        What are we cutting today?
      </p>
    </div>
  );
}
