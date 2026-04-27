import { Button } from "@/components/ui/button";

export const MobileStickyCta = () => (
  <div className="md:hidden fixed bottom-0 inset-x-0 z-40 p-3 bg-background/90 backdrop-blur-xl border-t border-border">
    <Button asChild variant="hero" className="w-full" size="lg">
      <a href="#calculator">Рассчитать авто</a>
    </Button>
  </div>
);