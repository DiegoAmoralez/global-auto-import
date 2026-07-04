import { useEffect } from "react";
import { Faq } from "@/components/site/Faq";

const FaqPage = () => {
  useEffect(() => {
    document.title = "FAQ — PKMOTORS";
    const meta = document.querySelector('meta[name="description"]') || document.createElement("meta");
    meta.setAttribute("name", "description");
    meta.setAttribute(
      "content",
      "Ответы на частые вопросы об импорте авто из Кореи, Китая, США, Европы и ОАЭ: сроки, цена под ключ, таможня и доставка.",
    );
    document.head.appendChild(meta);
  }, []);

  return (
    <div className="pt-20 lg:pt-24">
      <Faq variant="page" />
    </div>
  );
};

export default FaqPage;
