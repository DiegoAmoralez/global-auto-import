import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";

/** Плавное замедление в конце, без резкого старта — меньше ощущения «вспышки». */
const easeSmooth = [0.22, 1, 0.36, 1] as const;

/** Обёртка маршрутов: мягкий переход без полного провала opacity (нет белой вспышки). */
export const PageTransition = () => {
  const location = useLocation();
  const pathnameKey = location.pathname;
  const [reduceMotion, setReduceMotion] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : false,
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = () => setReduceMotion(mq.matches);
    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, []);

  return (
    <div className="min-h-dvh bg-background">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={pathnameKey}
          className="min-h-dvh"
          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0.97,
                  y: 6,
                }
          }
          animate={{ opacity: 1, y: 0 }}
          exit={
            reduceMotion
              ? undefined
              : {
                  opacity: 0.97,
                  y: -4,
                }
          }
          transition={{
            duration: reduceMotion ? 0 : 0.42,
            ease: easeSmooth,
          }}
        >
          <Outlet />
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
