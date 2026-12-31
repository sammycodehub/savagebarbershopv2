"use client";

import { X } from "lucide-react";
import { type ReactNode, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import { cn } from "@/lib/utils";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  size?: "default" | "lightbox";
  children: ReactNode;
}

const ENTER_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const SHEET_SPRING = { type: "spring" as const, stiffness: 480, damping: 36 };

export function Modal({
  open,
  onClose,
  title,
  size = "default",
  children,
}: ModalProps) {
  const isLightbox = size === "lightbox";
  const reduceMotion = useReducedMotion();
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const dragY = useMotionValue(0);
  const drag = useRef<{
    pointerId: number;
    startY: number;
    samples: { y: number; t: number }[];
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  useEffect(() => {
    dragY.set(0);
  }, [open, dragY]);

  if (typeof document === "undefined") return null;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isLightbox || e.button !== 0) return;
    if (
      (e.target as HTMLElement).closest(
        "button, a, input, select, textarea, [role='button']"
      )
    ) {
      return;
    }
    drag.current = {
      pointerId: e.pointerId,
      startY: e.clientY,
      samples: [{ y: e.clientY, t: e.timeStamp }],
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.pointerId) return;
    const delta = e.clientY - d.startY;
    // Rubber-band resistance when the sheet is pulled up past its resting spot.
    dragY.set(delta > 0 ? delta : delta * 0.3);
    d.samples.push({ y: e.clientY, t: e.timeStamp });
    if (d.samples.length > 12) d.samples.shift();
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.pointerId) return;
    drag.current = null;

    const offset = dragY.get();
    const height = sheetRef.current?.offsetHeight ?? window.innerHeight;
    const recent = d.samples.filter((s) => e.timeStamp - s.t <= 100);
    const first = recent[0];
    const last = recent[recent.length - 1];
    const velocity =
      first && last && last.t > first.t
        ? (last.y - first.y) / (last.t - first.t)
        : 0;

    // Close past a quarter of the sheet height, or on a fast downward fling.
    if (
      !cancelled &&
      (offset > height * 0.25 || (offset > 0 && velocity > 0.4))
    ) {
      onClose();
      return;
    }

    animate(dragY, 0, reduceMotion ? { duration: 0 } : SHEET_SPRING);
  };

  const closeButton = (
    <button
      type="button"
      onClick={onClose}
      aria-label="Close"
      className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full text-text-muted transition-colors hover:bg-bg-surface-hover hover:text-text-primary"
    >
      <X size={20} />
    </button>
  );

  const titleBlock = title && (
    <h2 className="type-heading mb-4 pr-12 text-text-primary">{title}</h2>
  );

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="modal"
          className={cn(
            "fixed inset-0 z-50 flex",
            isLightbox
              ? "items-center justify-center p-0 sm:p-4"
              : "items-end justify-center sm:items-center sm:p-4"
          )}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
          transition={{ duration: 0.2 }}
        >
          <div
            className="absolute inset-0"
            style={{ backgroundColor: "var(--backdrop-scrim)" }}
            onClick={onClose}
            aria-hidden="true"
          />

          {isLightbox ? (
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={title}
              className="relative flex h-full max-w-4xl flex-col justify-center bg-bg-canvas p-4 sm:h-auto sm:rounded-[var(--radius-card)] sm:border sm:border-border-subtle sm:bg-bg-surface"
              initial={reduceMotion ? false : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={
                reduceMotion
                  ? { opacity: 0, transition: { duration: 0.12 } }
                  : { opacity: 0, scale: 0.98, transition: { duration: 0.15 } }
              }
              transition={{ duration: 0.22, ease: ENTER_EASE }}
            >
              {closeButton}
              {titleBlock}
              {children}
            </motion.div>
          ) : (
            <motion.div
              className="relative w-full"
              initial={reduceMotion ? false : { y: "100%" }}
              animate={{ y: 0 }}
              exit={
                reduceMotion
                  ? { opacity: 0, transition: { duration: 0.12 } }
                  : { y: "110vh", transition: { duration: 0.15, ease: "easeIn" } }
              }
              transition={
                reduceMotion
                  ? { duration: 0.12 }
                  : { duration: 0.28, ease: ENTER_EASE }
              }
            >
              <motion.div
                ref={sheetRef}
                style={{ y: dragY, touchAction: "none" }}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={(e) => endDrag(e)}
                onPointerCancel={(e) => endDrag(e, true)}
                role="dialog"
                aria-modal="true"
                aria-label={title}
                className="glass-surface relative max-h-[85svh] w-full overflow-y-auto rounded-t-[var(--radius-card)] border-t border-border-subtle p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:mx-auto sm:max-w-md sm:rounded-[var(--radius-card)] sm:border"
              >
                <div
                  className="mx-auto mb-3 h-1 w-10 rounded-full bg-text-muted/35 sm:hidden"
                  aria-hidden="true"
                />
                {closeButton}
                {titleBlock}
                {children}
              </motion.div>
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
