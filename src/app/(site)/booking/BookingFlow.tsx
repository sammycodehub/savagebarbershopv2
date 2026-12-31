"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Service } from "@/types";
import { ServiceSelector } from "@/components/booking/ServiceSelector";
import { DateTimePicker } from "@/components/booking/DateTimePicker";
import { Button } from "@/components/ui/Button";
import { BookingSteps } from "@/components/booking/BookingSteps";
import { cn, formatCurrency, formatDateTimeLabel, formatDuration } from "@/lib/utils";

const DRAFT_KEY = "savage_booking_draft";

export function BookingFlow({
  services,
  preselectedId,
}: {
  services: Service[];
  preselectedId: number | null;
}) {
  const router = useRouter();
  const [selectedService, setSelectedService] = useState<Service | null>(() => {
    if (preselectedId) {
      return services.find((s) => s.id === preselectedId) ?? null;
    }
    return null;
  });
  const [changingService, setChangingService] = useState(!preselectedId);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [slotTakenMessage, setSlotTakenMessage] = useState<string | null>(null);
  const [availabilityReload, setAvailabilityReload] = useState(0);

  // Restore draft choice if returning from sign-in or back navigation.
  useEffect(() => {
    if (preselectedId) return;
    const id = window.setTimeout(() => {
      try {
        const raw = window.sessionStorage.getItem(DRAFT_KEY);
        if (!raw) return;
        const draft = JSON.parse(raw) as {
          serviceId?: number;
          slot?: string | null;
        };
        if (draft.serviceId) {
          const match = services.find((s) => s.id === draft.serviceId) ?? null;
          if (match) {
            setSelectedService(match);
            setChangingService(false);
          }
        }
        if (draft.slot && new Date(draft.slot).getTime() > Date.now()) {
          setSelectedSlot(draft.slot);
        }
      } catch {
        // Ignore storage errors.
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, [preselectedId, services]);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          serviceId: selectedService?.id ?? null,
          slot: selectedSlot,
        })
      );
    } catch {
      // Ignore storage errors.
    }
  }, [selectedService, selectedSlot]);

  const handleContinue = async () => {
    if (!selectedService || !selectedSlot || submitting) return;
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/bookings/lock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: selectedService.id,
          appointmentTimestamp: selectedSlot,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        if (res.status === 409 || data.code === "slot_taken") {
          setSelectedSlot(null);
          setError(null);
          setSlotTakenMessage(
            data.error ??
              "That time is already booked. Pick another open time above."
          );
          setAvailabilityReload((n) => n + 1);
          setSubmitting(false);
          return;
        }
        setError(data.error ?? "Something went wrong. Please try again.");
        setSubmitting(false);
        return;
      }

      try {
        window.sessionStorage.removeItem(DRAFT_KEY);
      } catch {
        // Ignore storage errors.
      }

      router.push(`/booking/checkout?booking=${data.booking.id}`);
    } catch {
      setError("Could not hold your slot. Check your connection and try again.");
      setSubmitting(false);
    }
  };

  const currentStep = selectedService && !changingService ? 1 : 0;

  return (
    <div className="flex flex-col gap-6">
      <BookingSteps current={currentStep} />

      {selectedService && !changingService ? (
        <section className="card-elevated flex items-center justify-between gap-4 rounded-[var(--radius-card)] py-3 pl-4 pr-3">
          <div className="min-w-0">
            <h2 className="type-card-title break-words text-text-primary">
              {selectedService.service_name}
            </h2>
            <p className="mt-0.5 text-sm tabular-nums text-text-muted">
              {formatDuration(selectedService.duration_mins)},{" "}
              {formatCurrency(selectedService.price)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setChangingService(true)}
            className="min-h-11 shrink-0 rounded-full border border-border-strong px-4 text-sm font-bold text-text-primary transition-colors hover:bg-bg-surface-hover"
          >
            Change
          </button>
        </section>
      ) : (
        <section>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="type-heading text-text-primary">
              Choose a service
            </h2>
            {selectedService && (
              <button
                type="button"
                onClick={() => setChangingService(false)}
                className="min-h-11 px-2 text-sm font-bold text-text-muted hover:text-text-primary"
              >
                Cancel
              </button>
            )}
          </div>
          <ServiceSelector
            services={services}
            selectedId={selectedService?.id ?? null}
            onSelect={(service) => {
              setSelectedService(service);
              setSelectedSlot(null);
              setError(null);
              setChangingService(false);
            }}
          />
        </section>
      )}

      {selectedService && !changingService && (
        <section>
          <h2 className="type-heading mb-3 text-text-primary">
            Pick a date and time
          </h2>
          {slotTakenMessage && (
            <p
              role="alert"
              className="mb-4 rounded-[var(--radius-input)] border border-status-warning/50 bg-status-warning/10 px-4 py-3 text-sm text-status-warning"
            >
              {slotTakenMessage}
            </p>
          )}
          <DateTimePicker
            serviceId={selectedService.id}
            selectedSlot={selectedSlot}
            reloadKey={availabilityReload}
            onSelectSlot={(slot) => {
              setSlotTakenMessage(null);
              setError(null);
              setSelectedSlot(slot);
            }}
          />
        </section>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-[var(--radius-input)] border border-status-error/40 bg-status-error/10 px-4 py-3 text-sm text-status-error"
        >
          {error}
        </p>
      )}

      {/* Sticky frosted-glass booking bar (replaces bottom nav) */}
      <div className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2">
        <div className="glass-surface mx-auto flex max-w-2xl items-center justify-between gap-3 rounded-full py-2 pl-5 pr-2">
          <div className="min-w-0" aria-live="polite">
            {selectedService ? (
              <>
                <p className="truncate text-sm font-bold tabular-nums text-text-primary">
                  {selectedSlot
                    ? formatDateTimeLabel(selectedSlot)
                    : "Pick a time"}
                </p>
                <p className="truncate text-xs tabular-nums text-text-muted">
                  {formatCurrency(selectedService.price)},{" "}
                  {selectedService.service_name}
                </p>
              </>
            ) : (
              <p className="text-sm text-text-muted">Pick a service</p>
            )}
          </div>

          <Button
            size="md"
            disabled={!selectedService || !selectedSlot || submitting}
            onClick={handleContinue}
            className="shrink-0"
          >
            {submitting ? "Holding slot…" : "Continue"}
          </Button>
        </div>
      </div>
    </div>
  );
}
