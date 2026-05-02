import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
import { scrollToAnchorCentered, scrollToIdWithHeaderOffset } from "@/lib/scrollAnchor";

const scrollDocumentTop = () => {
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
};

/** Сбрасывает скролл до первой отрисовки при смене маршрута; якоря вроде /#contacts обрабатываем отдельно. */
export const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useLayoutEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      const tryAnchor = () => {
        if (id === "contact-request") return scrollToIdWithHeaderOffset(id, "auto");
        return scrollToAnchorCentered(`#${id}`, "auto");
      };
      if (!tryAnchor()) {
        requestAnimationFrame(() => {
          if (!tryAnchor()) scrollDocumentTop();
        });
      }
      return;
    }
    scrollDocumentTop();
  }, [pathname, hash]);

  return null;
};
