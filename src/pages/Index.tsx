import { Header } from "@/components/site/Header";
import { Hero } from "@/components/site/Hero";
import { Benefits } from "@/components/site/Benefits";
import { Countries } from "@/components/site/Countries";
import { CalculatorSection } from "@/components/site/Calculator";
import { Cars } from "@/components/site/Cars";
import { HowItWorks } from "@/components/site/HowItWorks";
import { Transparency } from "@/components/site/Transparency";
import { Manager } from "@/components/site/Manager";
import { Reviews } from "@/components/site/Reviews";
import { Faq } from "@/components/site/Faq";
import { Contacts } from "@/components/site/Contacts";
import { Footer } from "@/components/site/Footer";
import { ChatWidget } from "@/components/site/ChatWidget";
import { MobileStickyCta } from "@/components/site/MobileStickyCta";
import { useEffect } from "react";

const Index = () => {
  useEffect(() => {
    document.title = "PK Motors — Авто из Кореи, Китая и США под ключ";
    const meta = document.querySelector('meta[name="description"]') || document.createElement("meta");
    meta.setAttribute("name", "description");
    meta.setAttribute(
      "content",
      "Импорт автомобилей из Кореи, Китая и США под ключ. Прозрачный расчет, проверка истории, доставка и оформление. Персональный менеджер."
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
        <CalculatorSection />
        <Cars />
        <HowItWorks />
        <Transparency />
        <Manager />
        <Reviews />
        <Faq />
        <Contacts />
      </main>
      <Footer />
      <ChatWidget />
      <MobileStickyCta />
    </div>
  );
};

export default Index;
