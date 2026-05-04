import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export const CarPhotoCarousel = ({
  photos,
  alt,
  children,
}: {
  photos: string[];
  alt: string;
  children?: ReactNode;
}) => {
  const uniquePhotos = useMemo(
    () => Array.from(new Set(photos.map((photo) => photo.trim()).filter(Boolean))),
    [photos],
  );
  const [index, setIndex] = useState(0);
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

  return (
    <div className="relative aspect-[16/10] overflow-hidden bg-muted">
      {activePhoto ? (
        <img src={activePhoto} alt={alt} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">Нет фото</div>
      )}

      {hasSeveralPhotos && (
        <>
          <button
            type="button"
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              handlePrev();
            }}
            className="absolute left-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-background/90 text-foreground shadow-soft backdrop-blur-md transition-all duration-200 hover:-translate-x-0.5 hover:bg-background active:scale-95"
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
            className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-background/90 text-foreground shadow-soft backdrop-blur-md transition-all duration-200 hover:translate-x-0.5 hover:bg-background active:scale-95"
            aria-label="Следующее фото"
          >
            <ChevronRight className="h-5 w-5" aria-hidden />
          </button>
          <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-1.5">
            {uniquePhotos.map((photo, photoIndex) => (
              <span
                key={photo}
                className={`h-1.5 rounded-full transition-all duration-200 ${photoIndex === index ? "w-5 bg-accent" : "w-1.5 bg-white/55"}`}
                aria-hidden
              />
            ))}
          </div>
        </>
      )}

      {children}
    </div>
  );
};
