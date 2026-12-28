"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Modal } from "@/components/ui/Modal";

const GALLERY_COUNT = 20;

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
  const featured = galleryImages[0];
  const pair = galleryImages.slice(1, 3);
  const desktopSecondary = galleryImages.slice(1, 5);
  const rest = galleryImages.slice(5);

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
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="type-heading text-text-primary">Recent work</h2>
            <p className="type-subtitle mt-1 text-text-muted">
              Cuts from the shop floor.
            </p>
          </div>
          <span className="card-elevated shrink-0 rounded-full px-3 py-1 text-xs font-medium tabular-nums text-text-muted">
            {GALLERY_COUNT} photos
          </span>
        </div>

        {/* Desktop & tablet editorial layout: 1 large + 4 smaller */}
        <div className="mt-6 hidden gap-3 sm:grid sm:grid-cols-4 sm:grid-rows-2">
          <button
            type="button"
            onClick={() => setActiveIndex(0)}
            className="group relative col-span-2 row-span-2 min-h-[360px] overflow-hidden rounded-[var(--radius-card)] border border-border-subtle bg-bg-surface"
            aria-label={`Open ${featured.alt}`}
          >
            <Image
              src={featured.src}
              alt={featured.alt}
              fill
              sizes="(max-width: 1024px) 50vw, 480px"
              className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <span className="absolute bottom-3 left-3 rounded-full bg-[#050505]/80 px-3 py-1 text-xs font-medium tabular-nums text-[#F7F4EC]">
              1 / {GALLERY_COUNT}
            </span>
          </button>

          {desktopSecondary.map((image, i) => (
            <button
              key={image.src}
              type="button"
              onClick={() => setActiveIndex(i + 1)}
              className="group relative aspect-[4/5] overflow-hidden rounded-[var(--radius-card)] border border-border-subtle bg-bg-surface"
              aria-label={`Open ${image.alt}`}
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes="(max-width: 1024px) 25vw, 240px"
                className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </button>
          ))}
        </div>

        {/* Mobile lookbook layout: 1 large lead + 2 stacked pair, then swipe row */}
        <div className="mt-5 flex flex-col gap-3 sm:hidden">
          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => setActiveIndex(0)}
              className="relative col-span-2 h-72 overflow-hidden rounded-[var(--radius-card)] border border-border-subtle bg-bg-surface"
              aria-label={`Open ${featured.alt}`}
            >
              <Image
                src={featured.src}
                alt={featured.alt}
                fill
                sizes="260px"
                className="object-cover object-top"
              />
              <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#050505]/80 px-2.5 py-1 text-[11px] font-medium tabular-nums text-[#F7F4EC]">
                1 / {GALLERY_COUNT}
              </span>
            </button>

            <div className="flex flex-col gap-2.5">
              {pair.map((image, i) => (
                <button
                  key={image.src}
                  type="button"
                  onClick={() => setActiveIndex(i + 1)}
                  className="relative flex-1 overflow-hidden rounded-[var(--radius-card)] border border-border-subtle bg-bg-surface"
                  aria-label={`Open ${image.alt}`}
                >
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    sizes="130px"
                    className="object-cover object-top"
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="no-scrollbar flex snap-x snap-mandatory gap-2.5 overflow-x-auto pb-1">
            {galleryImages.slice(3, 12).map((image, index) => (
              <button
                key={image.src}
                type="button"
                onClick={() => setActiveIndex(index + 3)}
                className="relative h-44 w-36 shrink-0 snap-start overflow-hidden rounded-[var(--radius-card)] border border-border-subtle bg-bg-surface"
                aria-label={`Open ${image.alt}`}
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="144px"
                  className="object-cover object-top"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Expandable grid for remaining photos */}
        {showAll && (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {rest.map((image, i) => (
              <button
                key={image.src}
                type="button"
                onClick={() => setActiveIndex(i + 5)}
                className="group relative aspect-[4/5] overflow-hidden rounded-[var(--radius-card)] border border-border-subtle bg-bg-surface"
                aria-label={`Open ${image.alt}`}
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(max-width: 639px) 50vw, 200px"
                  className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </button>
            ))}
          </div>
        )}

        <div className="mt-5">
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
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
