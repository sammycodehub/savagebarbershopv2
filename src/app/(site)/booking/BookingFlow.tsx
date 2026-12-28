"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { Service } from "@/types";
import { ServiceSelector } from "@/components/booking/ServiceSelector";
import { DateTimePicker } from "@/components/booking/DateTimePicker";
import { Button } from "@/components/ui/Button";
import { formatCurrency, formatDateTimeLabel, formatDuration } from "@/lib/utils";

const sectionEnter = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35, ease: "easeOut" as const },
};

function scrollSectionIntoView(el: HTMLElement | null) {
  el?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function BookingFlow({
  services,
  preselectedId,
}: {
  services: Service[];
  preselectedId: number | null;
}) {
  const router = useRouter();
  const [selectedService, setSelectedService] = useState<Service | null>(
    () => services.find((s) => s.id === preselectedId) ?? null
  );
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [slotTakenMessage, setSlotTakenMessage] = useState<string | null>(null);
  const [availabilityReload, setAvailabilityReload] = useState(0);

  const serviceRef = useRef<HTMLElement>(null);
  const datetimeRef = useRef<HTMLElement>(null);
  const summaryRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!selectedSlot) return;
    const id = window.setTimeout(() => {
      scrollSectionIntoView(summaryRef.current);
    }, 200);
    return () => window.clearTimeout(id);
  }, [selectedSlot]);

  const handleContinue = async () => {
    if (!selectedService || !selectedSlot) return;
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
              "That time is already booked. Please go back and pick another time."
          );
          setAvailabilityReload((n) => n + 1);
          setSubmitting(false);
          window.setTimeout(() => scrollSectionIntoView(datetimeRef.current), 50);
          return;
        }
        setError(data.error ?? "Something went wrong. Please try again.");
        setSubmitting(false);
        return;
      }

      router.push(`/booking/checkout?booking=${data.booking.id}`);
    } catch {
      setError("Something went wrong. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-10">
      <motion.section
        ref={serviceRef}
        className="scroll-mt-24"
        {...sectionEnter}
      >
        <h2 className="font-display mb-4 flex items-baseline gap-3 text-4xl text-neon-silver">
          <span className="font-mono text-sm text-savage-gold">01</span> Choose
          a service
        </h2>
        <ServiceSelector
          services={services}
          selectedId={selectedService?.id ?? null}
          onSelect={(service) => {
            setSelectedService(service);
            setSelectedSlot(null);
            window.setTimeout(() => {
              scrollSectionIntoView(datetimeRef.current);
            }, 200);
          }}
        />
      </motion.section>

      {selectedService && (
        <motion.section
          ref={datetimeRef}
          className="scroll-mt-24"
          {...sectionEnter}
        >
          <h2 className="font-display mb-4 flex items-baseline gap-3 text-4xl text-neon-silver">
            <span className="font-mono text-sm text-savage-gold">02</span> Pick
            a date &amp; time
          </h2>
          {slotTakenMessage && (
            <p
              role="alert"
              className="mb-4 rounded-lg border border-warning-amber/40 bg-warning-amber/10 px-4 py-3 text-sm text-warning-amber"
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
              setSelectedSlot(slot);
            }}
          />
        </motion.section>
      )}

      {selectedService && selectedSlot && (
        <motion.section
          ref={summaryRef}
          className="scroll-mt-24 flex flex-col gap-5"
          {...sectionEnter}
        >
          <div className="rounded-2xl border border-savage-gold/25 bg-surface-charcoal p-6">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted-gray">
              You&apos;re booking
            </p>
            <p className="font-display mt-2 text-4xl text-neon-silver">
              {selectedService.service_name}
            </p>
            <p className="mt-2 text-sm text-muted-gray">
              {formatDateTimeLabel(selectedSlot)} ·{" "}
              {formatDuration(selectedService.duration_mins)}
            </p>
            <p className="mt-3 font-mono text-2xl font-semibold text-savage-gold">
              {formatCurrency(selectedService.price)}
            </p>
          </div>

          {error && (
            <p className="rounded-lg border border-error-red/30 bg-error-red/10 px-4 py-3 text-sm text-error-red">
              {error}
            </p>
          )}

          <Button
            size="lg"
            disabled={submitting}
            onClick={handleContinue}
          >
            {submitting ? "Holding your slot…" : "Continue to checkout"}
          </Button>
        </motion.section>
      )}
    </div>
  );
}
