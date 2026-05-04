import { motion } from "framer-motion";
import { Outlet, useLocation } from "react-router-dom";

/**
 * Смена маршрута: только мягкое проявление (как короткий кроссфейд при свайпе),
 * без сдвига контента — без «рывка» и без проступания фона.
 */
export const PageTransition = () => {
  const location = useLocation();
  return (
    <div className="min-h-dvh bg-background">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0.88 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
        className="min-h-dvh"
      >
        <Outlet />
      </motion.div>
    </div>
  );
};
