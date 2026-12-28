"use client";

import { useEffect, useState } from "react";

export function OfflineBanner() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const sync = () => setOffline(!navigator.onLine);
    const onOffline = () => setOffline(true);
    const onOnline = () => setOffline(false);
    const id = window.setTimeout(sync, 0);
    window.addEventListener("offline", onOffline);
    window.addEventListener("online", onOnline);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("online", onOnline);
    };
  }, []);

  if (!offline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-4 top-[max(0.75rem,env(safe-area-inset-top))] z-50 mx-auto flex max-w-md items-center gap-2.5 rounded-[var(--radius-card)] border border-status-warning/50 bg-bg-surface px-4 py-3 text-sm text-text-on-dark"
    >
      <span
        className="h-2 w-2 shrink-0 rounded-full bg-status-warning"
        aria-hidden="true"
      />
      <span>You are offline. Reconnect to check open slots or pay.</span>
    </div>
  );
}
