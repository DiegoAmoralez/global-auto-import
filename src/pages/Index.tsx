import { Header } from "@/components/site/Header";
import { Hero } from "@/components/site/Hero";
import { Benefits } from "@/components/site/Benefits";
import { Countries } from "@/components/site/Countries";
import { HowItWorks } from "@/components/site/HowItWorks";
import { Transparency } from "@/components/site/Transparency";
import { Manager } from "@/components/site/Manager";
import { Reviews } from "@/components/site/Reviews";
import { Faq } from "@/components/site/Faq";
import { Contacts } from "@/components/site/Contacts";
import { Footer } from "@/components/site/Footer";
import { ChatWidget } from "@/components/site/ChatWidget";
import { useEffect } from "react";

const Index = () => {
  useEffect(() => {
    document.title = "PK Motors — новые и б/у авто из Кореи, Китая, США, Европы и ОАЭ";
    const meta = document.querySelector('meta[name="description"]') || document.createElement("meta");
    meta.setAttribute("name", "description");
    meta.setAttribute(
      "content",
      "Импорт новых автомобилей и авто с пробегом из Кореи, Китая, США, Европы и ОАЭ под ключ. Прозрачный расчет, проверка истории, доставка и оформление."
    );
    document.head.appendChild(meta);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <Hero />
        <Benefits />
        <Countries />
        <HowItWorks />
        <Transparency />
        <Manager />
        <Reviews />
        <Faq />
        <Contacts />
      </main>
      <Footer />
      <ChatWidget />
    </div>
  );
};

export default Index;
