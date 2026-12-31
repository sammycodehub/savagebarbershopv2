"use client";

import { useEffect, useState } from "react";
import { formatCountdown } from "@/lib/utils";

export function CountdownTimer({
  heldUntil,
  onExpire,
}: {
  heldUntil: string;
  onExpire: () => void;
}) {
  const [secondsLeft, setSecondsLeft] = useState(() =>
    Math.max(0, Math.floor((new Date(heldUntil).getTime() - Date.now()) / 1000))
  );

  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = Math.max(
        0,
        Math.floor((new Date(heldUntil).getTime() - Date.now()) / 1000)
      );
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        clearInterval(interval);
        onExpire();
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [heldUntil, onExpire]);

  const isUrgent = secondsLeft <= 60;

  return (
    <p
      className={`text-sm font-bold tabular-nums ${
        isUrgent ? "text-status-warning" : "text-text-primary"
      }`}
    >
      Held for you for {formatCountdown(secondsLeft)}
    </p>
  );
}
