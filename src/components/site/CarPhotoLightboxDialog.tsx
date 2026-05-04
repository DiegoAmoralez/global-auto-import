import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

export const CarPhotoLightboxDialog = ({
  open,
  onOpenChange,
  photos,
  title,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  photos: string[];
  title: string;
}) => {
  const uniquePhotos = useMemo(
    () => Array.from(new Set(photos.map((photo) => photo.trim()).filter(Boolean))),
    [photos],
  );
  const [index, setIndex] = useState(0);
  const activePhoto = uniquePhotos[index] ?? "";
  const hasSeveralPhotos = uniquePhotos.length > 1;

  useEffect(() => {
    if (!open) return;
    setIndex(0);
  }, [open, uniquePhotos.join("|")]);

  const handlePrev = () => {
    setIndex((current) => (current === 0 ? uniquePhotos.length - 1 : current - 1));
  };

  const handleNext = () => {
    setIndex((current) => (current + 1) % uniquePhotos.length);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-[min(92vh,900px)] w-[min(96vw,1200px)] max-w-none translate-x-[-50%] translate-y-[-50%] gap-0 overflow-hidden border border-white/10 bg-zinc-950 p-2 shadow-2xl sm:p-4"
        onOpenAutoFocus={(event) => event.preventDefault()}
      >
        <DialogTitle className="sr-only">Фото: {title}</DialogTitle>
        <div className="relative flex min-h-[min(70vh,760px)] items-center justify-center">
          {activePhoto ? (
            <img src={activePhoto} alt={title} className="max-h-[min(85vh,860px)] w-full object-contain" />
          ) : (
            <p className="py-16 text-center text-sm text-zinc-400">Нет фото</p>
          )}

          {hasSeveralPhotos && activePhoto && (
            <>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  handlePrev();
                }}
                className="absolute left-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-background/90 text-foreground shadow-lg backdrop-blur-md transition-all duration-200 ease-out hover:-translate-x-0.5 hover:bg-background active:scale-[0.98]"
                aria-label="Предыдущее фото"
              >
                <ChevronLeft className="h-6 w-6" aria-hidden />
              </button>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  handleNext();
                }}
                className="absolute right-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-background/90 text-foreground shadow-lg backdrop-blur-md transition-all duration-200 ease-out hover:translate-x-0.5 hover:bg-background active:scale-[0.98]"
                aria-label="Следующее фото"
              >
                <ChevronRight className="h-6 w-6" aria-hidden />
              </button>
            </>
          )}
        </div>

        {hasSeveralPhotos && (
          <div className="flex justify-center gap-2 pb-1 pt-3">
            {uniquePhotos.map((photo, photoIndex) => (
              <button
                key={photo}
                type="button"
                onClick={() => setIndex(photoIndex)}
                className={`h-2 rounded-full transition-all duration-200 ease-out ${photoIndex === index ? "w-8 bg-accent" : "w-2 bg-white/40 hover:bg-white/60"}`}
                aria-label={`Фото ${photoIndex + 1} из ${uniquePhotos.length}`}
              />
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
