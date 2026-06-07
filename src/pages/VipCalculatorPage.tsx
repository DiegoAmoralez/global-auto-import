import { useEffect } from "react";
import { VipUsaCalculator } from "@/components/site/VipUsaCalculator";
import { ChatWidget } from "@/components/site/ChatWidget";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";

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

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <VipUsaCalculator className="pt-24 lg:pt-28" />
      </main>
      <Footer />
      <ChatWidget />
    </div>
  );
};

export default VipCalculatorPage;
