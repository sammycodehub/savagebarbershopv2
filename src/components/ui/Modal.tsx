"use client";

import { X } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  size?: "default" | "lightbox";
  children: ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  size = "default",
  children,
}: ModalProps) {
  const dragStartY = useRef<number | null>(null);
  const [dragOffset, setDragOffset] = useState(0);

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

  if (!open || typeof document === "undefined") return null;

  const isLightbox = size === "lightbox";

  const handleTouchStart = (e: React.TouchEvent) => {
    if (isLightbox) return;
    dragStartY.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isLightbox || dragStartY.current === null) return;
    const delta = e.touches[0].clientY - dragStartY.current;
    if (delta > 0) setDragOffset(delta);
  };

  const handleTouchEnd = () => {
    if (isLightbox) return;
    if (dragOffset > 96) {
      setDragOffset(0);
      dragStartY.current = null;
      onClose();
      return;
    }
    setDragOffset(0);
    dragStartY.current = null;
  };

  return createPortal(
    <div
      className={cn(
        "fixed inset-0 z-50 flex",
        isLightbox
          ? "items-center justify-center p-0 sm:p-4"
          : "items-end justify-center sm:items-center sm:p-4"
      )}
    >
      <div
        className="absolute inset-0"
        style={{ backgroundColor: "var(--backdrop-scrim)" }}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        style={
          !isLightbox && dragOffset > 0
            ? { transform: `translateY(${dragOffset}px)` }
            : undefined
        }
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className={cn(
          "relative w-full transition-transform duration-150",
          isLightbox
            ? "flex h-full max-w-4xl flex-col justify-center bg-bg-canvas p-4 sm:h-auto sm:rounded-[var(--radius-card)] sm:border sm:border-border-subtle sm:bg-bg-surface"
            : "glass-surface rounded-t-[var(--radius-card)] border-t border-border-subtle p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:max-w-md sm:rounded-[var(--radius-card)] sm:border"
        )}
      >
        {!isLightbox && (
          <div
            className="mx-auto mb-3 h-1 w-10 rounded-full bg-text-muted/35 sm:hidden"
            aria-hidden="true"
          />
        )}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full text-text-muted transition-colors hover:bg-bg-surface-hover hover:text-text-primary"
        >
          <X size={20} />
        </button>
        {title && (
          <h2 className="type-heading mb-4 pr-12 text-text-primary">
            {title}
          </h2>
        )}
        {children}
      </div>
    </div>,
    document.body
  );
}
