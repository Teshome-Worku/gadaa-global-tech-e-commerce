"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { CircularSpinner } from "@/components/ui/LoadingIndicators";

interface ProductGalleryProps {
  productName: string;
  primaryImage: string;
  primaryAlt: string;
  additionalImages?: string[];
}

export function ProductGallery({
  productName,
  primaryImage,
  primaryAlt,
  additionalImages = [],
}: ProductGalleryProps) {
  const images = useMemo(() => {
    const unique = Array.from(
      new Set([primaryImage, ...additionalImages].filter(Boolean))
    );
    return unique.map((src, index) => ({
      src,
      alt:
        index === 0
          ? primaryAlt
          : `${productName} alternate angle ${index + 1}`,
    }));
  }, [primaryImage, primaryAlt, additionalImages, productName]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [stageLoading, setStageLoading] = useState(false);

  const safeIndex = activeIndex < images.length ? activeIndex : 0;
  const activeImage = images[safeIndex];
  const hasMultiple = images.length > 1;

  const showPrev = useCallback(() => {
    if (!hasMultiple) return;
    setStageLoading(true);
    setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
  }, [hasMultiple, images.length]);

  const showNext = useCallback(() => {
    if (!hasMultiple) return;
    setStageLoading(true);
    setActiveIndex((prev) => (prev + 1) % images.length);
  }, [hasMultiple, images.length]);

  useEffect(() => {
    if (!lightboxOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLightboxOpen(false);
      } else if (event.key === "ArrowLeft") {
        showPrev();
      } else if (event.key === "ArrowRight") {
        showNext();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, showPrev, showNext]);

  return (
    <div className="flex flex-col gap-3">
      {/* Main Product Image Stage */}
      <div className="relative aspect-[4/3] w-full rounded border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden group">
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label={`Enlarge image of ${productName}`}
          className="relative block w-full h-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-light-secondary"
        >
          <Image
            key={activeImage.src}
            src={activeImage.src}
            alt={activeImage.alt}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 48vw"
            onLoad={() => setStageLoading(false)}
            onError={() => setStageLoading(false)}
            className="object-contain p-4 sm:p-6 transition-opacity duration-surface-enter ease-surface-enter"
          />
          {stageLoading && (
            <span className="absolute inset-0 bg-light-surface-container-lowest/60 flex items-center justify-center pointer-events-none">
              <CircularSpinner size="md" label="Loading product image" />
            </span>
          )}
        </button>

        {/* Image Count Pill */}
        {hasMultiple && (
          <span className="pointer-events-none absolute top-3 left-3 px-2.5 py-1 rounded-full bg-light-primary/85 text-light-on-primary font-mono text-mono-sm tabular-nums">
            {safeIndex + 1} / {images.length}
          </span>
        )}

        {/* Enlarge / Lightbox Trigger */}
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="Open full-size image viewer"
          className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest/95 text-light-on-surface hover:border-light-secondary hover:text-light-secondary font-label text-label-sm shadow-sm transition-colors duration-state-change"
        >
          <Expand className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Enlarge</span>
        </button>

        {/* Prev / Next Navigation Buttons */}
        {hasMultiple && (
          <>
            <button
              type="button"
              onClick={showPrev}
              aria-label="Previous product image"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface-container-lowest/95 text-light-primary hover:border-light-secondary hover:text-light-secondary shadow-sm inline-flex items-center justify-center transition-colors duration-state-change"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={showNext}
              aria-label="Next product image"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface-container-lowest/95 text-light-primary hover:border-light-secondary hover:text-light-secondary shadow-sm inline-flex items-center justify-center transition-colors duration-state-change"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {/* Interactive Thumbnails Strip */}
      {hasMultiple ? (
        <div
          role="group"
          aria-label="Product angle thumbnails"
          className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1"
        >
          {images.map((img, idx) => {
            const isSelected = idx === safeIndex;
            return (
              <button
                key={img.src}
                type="button"
                onClick={() => {
                  if (idx !== safeIndex) {
                    setStageLoading(true);
                    setActiveIndex(idx);
                  }
                }}
                aria-label={`View image ${idx + 1} of ${images.length}`}
                aria-pressed={isSelected}
                className={`relative w-20 h-16 sm:w-24 sm:h-[72px] shrink-0 rounded-sm bg-light-surface-container-lowest overflow-hidden border transition-all duration-state-change ${
                  isSelected
                    ? "border-light-secondary ring-2 ring-light-secondary/20"
                    : "border-light-outline-variant hover:border-light-secondary/60 opacity-80 hover:opacity-100"
                }`}
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  loading="eager"
                  sizes="96px"
                  className="object-contain p-1.5"
                />
              </button>
            );
          })}
        </div>
      ) : (
        <p className="font-body text-body-sm text-light-on-surface-variant">
          Click the product image above to inspect full resolution.
        </p>
      )}

      {/* Keyboard-Accessible Lightbox Modal */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${productName} image lightbox`}
          className="fixed inset-0 z-50 bg-light-primary/90 backdrop-blur-sm flex flex-col items-center justify-center p-4 sm:p-6"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative w-full max-w-4xl rounded bg-light-surface-container-lowest border border-light-outline-variant p-3 sm:p-5 flex flex-col gap-3 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-title text-title-sm sm:text-title-md text-light-on-surface truncate">
                  {productName}
                </p>
                <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  View {safeIndex + 1} of {images.length}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close enlarged image viewer"
                className="w-9 h-9 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-secondary hover:text-light-secondary inline-flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative w-full aspect-[4/3] max-h-[70vh] rounded-sm bg-light-surface-container-low overflow-hidden">
              <Image
                src={activeImage.src}
                alt={activeImage.alt}
                fill
                sizes="(max-width: 1024px) 92vw, 900px"
                className="object-contain p-3 sm:p-6"
              />

              {hasMultiple && (
                <>
                  <button
                    type="button"
                    onClick={showPrev}
                    aria-label="Previous image in lightbox"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full border border-light-outline-variant bg-light-surface-container-lowest/95 text-light-primary hover:text-light-secondary shadow inline-flex items-center justify-center"
                  >
                    <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    aria-label="Next image in lightbox"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full border border-light-outline-variant bg-light-surface-container-lowest/95 text-light-primary hover:text-light-secondary shadow inline-flex items-center justify-center"
                  >
                    <ChevronRight className="w-5 h-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            {hasMultiple && (
              <div className="flex items-center justify-center gap-2 overflow-x-auto pt-1">
                {images.map((img, idx) => (
                  <button
                    key={img.src}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Switch to view ${idx + 1}`}
                    className={`relative w-16 h-12 shrink-0 rounded-sm bg-light-surface-container-lowest border overflow-hidden ${
                      idx === safeIndex
                        ? "border-light-secondary ring-2 ring-light-secondary/20"
                        : "border-light-outline-variant opacity-75 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={img.src}
                      alt={img.alt}
                      fill
                      sizes="64px"
                      className="object-contain p-1"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
