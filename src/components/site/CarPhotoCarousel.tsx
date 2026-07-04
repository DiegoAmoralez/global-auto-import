import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const SWIPE_THRESHOLD = 40;

export const CarPhotoCarousel = ({
  photos,
  alt,
  children,
  onOpenGallery,
  initialIndex = 0,
}: {
  photos: string[];
  alt: string;
  children?: ReactNode;
  onOpenGallery?: (index: number) => void;
  initialIndex?: number;
}) => {
  const uniquePhotos = useMemo(
    () => Array.from(new Set(photos.map((photo) => photo.trim()).filter(Boolean))),
    [photos],
  );
  const [index, setIndex] = useState(initialIndex);
  const touchStart = useRef<number | null>(null);
  const activePhoto = uniquePhotos[index] ?? uniquePhotos[0];
  const hasSeveralPhotos = uniquePhotos.length > 1;

  useEffect(() => {
    setIndex(0);
  }, [uniquePhotos.join("|")]);

  const handlePrev = () => {
    setIndex((current) => (current === 0 ? uniquePhotos.length - 1 : current - 1));
  };

  const handleNext = () => {
    setIndex((current) => (current + 1) % uniquePhotos.length);
  };

  const handleOpenGallery = () => {
    onOpenGallery?.(index);
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    touchStart.current = event.changedTouches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (touchStart.current === null || !hasSeveralPhotos) return;
    const delta = (event.changedTouches[0]?.clientX ?? touchStart.current) - touchStart.current;
    touchStart.current = null;
    if (Math.abs(delta) < SWIPE_THRESHOLD) return;
    if (delta > 0) handlePrev();
    else handleNext();
  };

  return (
    <div
      className="relative aspect-[16/10] overflow-hidden bg-muted"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {activePhoto ? (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            handleOpenGallery();
          }}
          className="absolute inset-0 z-[1] block h-full w-full cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
          aria-label={`${alt}: открыть фото${hasSeveralPhotos ? ` ${index + 1} из ${uniquePhotos.length}` : ""}`}
        >
          <img
            src={activePhoto}
            alt={alt}
            loading="lazy"
            draggable={false}
            className="pointer-events-none h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </button>
      ) : (
        <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">Нет фото</div>
      )}

      {hasSeveralPhotos ? (
        <>
          <button
            type="button"
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              handlePrev();
            }}
            className="absolute left-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-background/90 text-foreground shadow-soft backdrop-blur-md transition-all duration-200 ease-out hover:-translate-x-0.5 hover:bg-background active:scale-[0.98] sm:left-3 sm:h-11 sm:w-11"
            aria-label="Предыдущее фото"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              handleNext();
            }}
            className="absolute right-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-background/90 text-foreground shadow-soft backdrop-blur-md transition-all duration-200 ease-out hover:translate-x-0.5 hover:bg-background active:scale-[0.98] sm:right-3 sm:h-11 sm:w-11"
            aria-label="Следующее фото"
          >
            <ChevronRight className="h-5 w-5" aria-hidden />
          </button>
          <div className="pointer-events-none absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/35 px-2.5 py-1 backdrop-blur-sm">
            {uniquePhotos.map((photo, photoIndex) => (
              <span
                key={photo}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-200",
                  photoIndex === index ? "w-5 bg-accent" : "w-1.5 bg-white/55",
                )}
                aria-hidden
              />
            ))}
            <span className="sr-only">
              Фото {index + 1} из {uniquePhotos.length}
            </span>
          </div>
        </>
      ) : null}

      {children}
    </div>
  );
};
