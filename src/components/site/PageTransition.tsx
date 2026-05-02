import { Outlet } from "react-router-dom";

/** Стабильная обёртка маршрутов без remount-анимации всей страницы. */
export const PageTransition = () => {
  return (
    <div className="min-h-dvh bg-background">
      <Outlet />
    </div>
  );
};
