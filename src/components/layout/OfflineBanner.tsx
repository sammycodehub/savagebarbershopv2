"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { WifiOff } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function OfflineBanner() {
  const [offline, setOffline] = useState(false);
  const [stillOffline, setStillOffline] = useState(false);
  const booking = usePathname().startsWith("/booking");

  // Asks the server, because "online" only means a network is attached.
  const retry = async () => {
    const res = await fetch("/offline.html", {
      method: "HEAD",
      cache: "no-store",
    }).catch(() => null);
    setOffline(!res?.ok);
    setStillOffline(!res?.ok);
  };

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

  // Booking needs the network, so block it rather than let it fail.
  if (booking) {
    return (
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="offline-title"
        className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 overscroll-contain bg-bg-canvas px-6 text-center"
      >
        <WifiOff size={40} className="text-text-muted" aria-hidden="true" />
        <h2 id="offline-title" className="type-heading text-text-primary">
          Oops, no connection
        </h2>
        <p className="text-sm text-text-muted">
          Please check your internet connection, then try again.
        </p>
        <p role="status" className="min-h-5 text-sm text-status-warning">
          {stillOffline ? "Still no connection." : ""}
        </p>
        <Button size="lg" className="w-full max-w-sm" onClick={retry} autoFocus>
          Try again
        </Button>
      </div>
    );
  }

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
