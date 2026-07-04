import { useEffect } from "react";
import { CalculatorSection } from "@/components/site/Calculator";

const CalculatorPage = () => {
  useEffect(() => {
    document.title = "Калькулятор стоимости — PKMOTORS";
    const meta = document.querySelector('meta[name="description"]') || document.createElement("meta");
    meta.setAttribute("name", "description");
    meta.setAttribute(
      "content",
      "Предварительный расчет стоимости нового или б/у авто под ключ из Кореи, Китая, США, Европы и ОАЭ: комиссия, доставка, таможня и услуги.",
    );
    document.head.appendChild(meta);
  }, []);

  return <CalculatorSection className="pt-20 lg:pt-28" />;
};

export default CalculatorPage;
