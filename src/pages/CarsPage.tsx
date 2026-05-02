import { useEffect } from "react";
import { Cars } from "@/components/site/Cars";
import { ChatWidget } from "@/components/site/ChatWidget";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
const CarsPage = () => {
  useEffect(() => {
    document.title = "Примеры авто — PK Motors";
    const meta = document.querySelector('meta[name="description"]') || document.createElement("meta");
    meta.setAttribute("name", "description");
    meta.setAttribute("content", "Примеры автомобилей из Кореи, Китая и США с фильтром по стране, типу двигателя, цене и срокам доставки.");
    document.head.appendChild(meta);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <Cars />
      </main>
      <Footer />
      <ChatWidget />
    </div>
  );
};

export default CarsPage;
