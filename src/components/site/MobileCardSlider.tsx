import { useEffect, useState, type ReactNode } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";

type MobileCardSliderProps = {
  children: ReactNode[];
  desktopClassName: string;
  slideClassName?: string;
  breakpoint?: "md" | "lg";
};

export const MobileCardSlider = ({
  children,
  desktopClassName,
  slideClassName = "basis-[88%] sm:basis-[76%]",
  breakpoint = "lg",
}: MobileCardSliderProps) => {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [count, setCount] = useState(0);
  const hiddenOnDesktop = breakpoint === "md" ? "md:hidden" : "lg:hidden";
  const showOnDesktop = breakpoint === "md" ? "hidden md:grid" : "hidden lg:grid";

  useEffect(() => {
    if (!api) return;

    const onSelect = () => {
      setCount(api.scrollSnapList().length);
      setCurrent(api.selectedScrollSnap());
    };

    onSelect();
    api.on("reInit", onSelect);
    api.on("select", onSelect);

    return () => {
      api.off("select", onSelect);
      api.off("reInit", onSelect);
    };
  }, [api]);

  return (
    <>
      <div className={cn(showOnDesktop, desktopClassName)}>{children}</div>
      <div className={cn(hiddenOnDesktop, "overflow-hidden")}>
        <Carousel setApi={setApi} opts={{ align: "start", containScroll: "trimSnaps" }} className="w-full">
          <CarouselContent className="-ml-2 sm:-ml-3">
            {children.map((child, index) => (
              <CarouselItem key={index} className={cn(slideClassName, "pl-2 sm:pl-3")}>
                {child}
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
        {count > 1 ? (
          <div className="mt-4 flex items-center justify-center gap-2" aria-hidden={false}>
            {Array.from({ length: count }).map((_, index) => (
              <button
                key={index}
                type="button"
                aria-label={`Слайд ${index + 1}`}
                aria-current={index === current ? "true" : undefined}
                onClick={() => api?.scrollTo(index)}
                className={cn(
                  "rounded-full transition-all duration-200 ease-out",
                  index === current ? "h-2.5 w-8 bg-accent" : "h-2.5 w-2.5 bg-border hover:bg-accent/40",
                )}
              />
            ))}
          </div>
        ) : null}
      </div>
    </>
  );
};
