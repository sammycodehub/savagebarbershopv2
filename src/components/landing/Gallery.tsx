"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Modal } from "@/components/ui/Modal";

const GALLERY_COUNT = 20;
const PREVIEW_COUNT = 6;

const galleryImages = Array.from({ length: GALLERY_COUNT }, (_, i) => {
  const n = String(i + 1).padStart(2, "0");
  return {
    src: `/images/gallery/gallery-${n}.jpg`,
    alt: `Haircut by Savage Lifestyle Barber Shop, photo ${i + 1}`,
  };
});

export function Gallery() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const active = activeIndex === null ? null : galleryImages[activeIndex];
  const visible = showAll ? galleryImages : galleryImages.slice(0, PREVIEW_COUNT);

  const goPrev = useCallback(() => {
    setActiveIndex((current) =>
      current === null
        ? null
        : (current - 1 + galleryImages.length) % galleryImages.length
    );
  }, []);

  const goNext = useCallback(() => {
    setActiveIndex((current) =>
      current === null ? null : (current + 1) % galleryImages.length
    );
  }, []);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, goPrev, goNext]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (deltaX > 50) goPrev();
    if (deltaX < -50) goNext();
  };

  return (
    <section id="gallery" className="bg-bg-canvas">
      <div className="mx-auto max-w-2xl px-5 py-10 sm:px-6 sm:py-14 lg:max-w-5xl">
        <h2 className="type-heading text-text-primary">Recent work</h2>

        <div
          id="gallery-grid"
          className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6 sm:gap-3"
        >
          {visible.map((image, i) => (
            <button
              key={image.src}
              type="button"
              onClick={() => setActiveIndex(i)}
              className="group relative aspect-[4/5] overflow-hidden rounded-[var(--radius-input)] bg-bg-surface"
              aria-label={`Open photo ${i + 1} of ${GALLERY_COUNT}`}
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes="(max-width: 639px) 33vw, 160px"
                className="object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </button>
          ))}
        </div>

        <div className="mt-4">
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            aria-expanded={showAll}
            aria-controls="gallery-grid"
            className="card-elevated inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-bold text-text-primary transition-colors hover:bg-bg-surface-hover"
          >
            {showAll ? "Show fewer photos" : `View all ${GALLERY_COUNT} photos`}
          </button>
        </div>
      </div>

      <Modal
        open={active !== null}
        onClose={() => setActiveIndex(null)}
        title={
          activeIndex !== null
            ? `Photo ${activeIndex + 1} of ${galleryImages.length}`
            : "Gallery"
        }
        size="lightbox"
      >
        {active && (
          <div
            className="relative flex flex-col gap-3"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div className="relative aspect-[4/5] max-h-[70svh] w-full overflow-hidden rounded-[var(--radius-card)] bg-bg-canvas">
              <Image
                src={active.src}
                alt={active.alt}
                fill
                sizes="(max-width: 896px) 100vw, 896px"
                className="object-contain"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous photo"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border-dark bg-bg-surface px-4 text-sm font-medium text-text-on-dark transition-colors hover:bg-bg-surface-hover"
              >
                <ChevronLeft size={18} aria-hidden="true" />
                Previous
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next photo"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border-dark bg-bg-surface px-4 text-sm font-medium text-text-on-dark transition-colors hover:bg-bg-surface-hover"
              >
                Next
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
