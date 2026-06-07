import { cn } from "@/lib/utils";
import type { CarListing } from "./types";

export const getCarPreviewImage = (car: CarListing): string => {
  const primary = car.image?.trim();
  if (primary && !primary.startsWith("blob:")) return primary;

  const fromGallery = car.images?.find((image) => {
    const trimmed = image.trim();
    return trimmed && !trimmed.startsWith("blob:");
  });

  return fromGallery?.trim() ?? "";
};

export const getFeaturedCarCardClass = (featured: boolean, className?: string) =>
  cn(
    className,
    featured &&
      "border-2 border-accent bg-gradient-to-b from-accent/12 via-card to-card shadow-[0_16px_48px_-16px_hsl(42_80%_50%/0.65)] ring-2 ring-accent/45",
  );
