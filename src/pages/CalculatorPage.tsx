import { useEffect } from "react";
import { CalculatorSection } from "@/components/site/Calculator";
import { ChatWidget } from "@/components/site/ChatWidget";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
const CalculatorPage = () => {
  useEffect(() => {
    document.title = "Калькулятор стоимости — PK Motors";
    const meta = document.querySelector('meta[name="description"]') || document.createElement("meta");
    meta.setAttribute("name", "description");
    meta.setAttribute(
      "content",
      "Предварительный расчет стоимости нового или б/у авто под ключ из Кореи, Китая, США, Европы и ОАЭ: комиссия, доставка, таможня и услуги.",
    );
    document.head.appendChild(meta);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <CalculatorSection className="pt-24 lg:pt-28" />
      </main>
      <Footer />
      <ChatWidget />
    </div>
  );
};

export default CalculatorPage;
