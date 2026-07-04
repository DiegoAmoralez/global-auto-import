import { useEffect } from "react";
import { VipUsaCalculator } from "@/components/site/VipUsaCalculator";

const VipCalculatorPage = () => {
  useEffect(() => {
    document.title = "Калькулятор доставки из США — PKMOTORS";
    const meta = document.querySelector('meta[name="description"]') || document.createElement("meta");
    meta.setAttribute("name", "description");
    meta.setAttribute(
      "content",
      "Ориентировочный расчёт: аукцион США, логистика в порт, доставка в Клайпеду, растаможка и пакет услуг до Минска. Не оферта — уточним по VIN и документам.",
    );
    document.head.appendChild(meta);
  }, []);

  return <VipUsaCalculator className="pt-20 lg:pt-28" />;
};

export default VipCalculatorPage;
