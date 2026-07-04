import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const SWIPE_THRESHOLD = 48;

export const CarPhotoLightboxDialog = ({
  open,
  onOpenChange,
  photos,
  title,
  initialIndex = 0,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  photos: string[];
  title: string;
  initialIndex?: number;
}) => {
  const uniquePhotos = useMemo(
    () => Array.from(new Set(photos.map((photo) => photo.trim()).filter(Boolean))),
    [photos],
  );
  const [index, setIndex] = useState(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const activePhoto = uniquePhotos[index] ?? "";
  const hasSeveralPhotos = uniquePhotos.length > 1;

  useEffect(() => {
    if (!open) return;
    const safeIndex = Math.min(Math.max(initialIndex, 0), Math.max(uniquePhotos.length - 1, 0));
    setIndex(safeIndex);
  }, [open, initialIndex, uniquePhotos.join("|"), uniquePhotos.length]);

  const handlePrev = useCallback(() => {
    setIndex((current) => (current === 0 ? uniquePhotos.length - 1 : current - 1));
  }, [uniquePhotos.length]);

  const handleNext = useCallback(() => {
    setIndex((current) => (current + 1) % uniquePhotos.length);
  }, [uniquePhotos.length]);

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      handlePrev();
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      handleNext();
    }
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    const touch = event.changedTouches[0];
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (!touchStart.current) return;
    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - touchStart.current.x;
    const deltaY = touch.clientY - touchStart.current.y;
    touchStart.current = null;

    if (Math.abs(deltaY) > Math.abs(deltaX) && deltaY > SWIPE_THRESHOLD * 1.5) {
      onOpenChange(false);
      return;
    }

    if (Math.abs(deltaX) < SWIPE_THRESHOLD || !hasSeveralPhotos) return;
    if (deltaX > 0) handlePrev();
    else handleNext();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        hideClose
        overlayClassName="z-[70] bg-black/90 backdrop-blur-sm"
        className="z-[70] flex max-h-[100dvh] w-[min(100dvw,1200px)] max-w-none translate-x-[-50%] translate-y-[-50%] flex-col gap-0 overflow-hidden rounded-none border-0 bg-zinc-950 p-0 shadow-2xl sm:max-h-[min(92dvh,900px)] sm:w-[min(96dvw,1200px)] sm:rounded-3xl sm:border sm:border-white/10"
        onOpenAutoFocus={(event) => event.preventDefault()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex shrink-0 items-center gap-3 border-b border-white/10 bg-zinc-950/95 px-3 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-5">
          <div className="min-w-0 flex-1">
            <DialogTitle className="truncate text-left text-sm font-semibold text-zinc-100 sm:text-base">{title}</DialogTitle>
            {hasSeveralPhotos ? (
              <p className="mt-0.5 text-xs tabular-nums text-zinc-400">
                {index + 1} / {uniquePhotos.length}
              </p>
            ) : null}
          </div>
          <DialogClose
            aria-label="Закрыть галерею"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-zinc-100 transition-all duration-200 ease-out hover:bg-white/20 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <X className="h-5 w-5" aria-hidden />
          </DialogClose>
        </div>

        <div
          className="relative flex min-h-[min(52dvh,560px)] flex-1 items-center justify-center bg-zinc-950 px-2 py-2 sm:min-h-[min(62dvh,680px)] sm:px-4"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {activePhoto ? (
            <img
              src={activePhoto}
              alt={title}
              className="max-h-[min(58dvh,720px)] w-full select-none object-contain sm:max-h-[min(72dvh,780px)]"
              draggable={false}
            />
          ) : (
            <p className="py-16 text-center text-sm text-zinc-400">Нет фото</p>
          )}

          {hasSeveralPhotos && activePhoto ? (
            <>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  handlePrev();
                }}
                className="absolute left-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-black/55 text-zinc-100 shadow-lg backdrop-blur-md transition-all duration-200 ease-out hover:bg-black/75 active:scale-[0.98] sm:left-4"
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
                className="absolute right-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-black/55 text-zinc-100 shadow-lg backdrop-blur-md transition-all duration-200 ease-out hover:bg-black/75 active:scale-[0.98] sm:right-4"
                aria-label="Следующее фото"
              >
                <ChevronRight className="h-6 w-6" aria-hidden />
              </button>
            </>
          ) : null}
        </div>

        {hasSeveralPhotos ? (
          <div className="shrink-0 border-t border-white/10 bg-zinc-950/95 px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-4">
            <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {uniquePhotos.map((photo, photoIndex) => (
                <button
                  key={photo}
                  type="button"
                  onClick={() => setIndex(photoIndex)}
                  aria-label={`Фото ${photoIndex + 1} из ${uniquePhotos.length}`}
                  aria-current={photoIndex === index ? "true" : undefined}
                  className={cn(
                    "relative h-14 w-[4.5rem] shrink-0 overflow-hidden rounded-xl border transition-all duration-200 ease-out sm:h-16 sm:w-20",
                    photoIndex === index
                      ? "border-accent ring-2 ring-accent/40"
                      : "border-white/15 opacity-75 hover:opacity-100",
                  )}
                >
                  <img src={photo} alt="" className="h-full w-full object-cover" draggable={false} />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="pb-[max(0.75rem,env(safe-area-inset-bottom))]" />
        )}
      </DialogContent>
    </Dialog>
  );
};
