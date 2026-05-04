import { useEffect } from "react";
import { Cars } from "@/components/site/Cars";
import { ChatWidget } from "@/components/site/ChatWidget";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
const CarsPage = () => {
  useEffect(() => {
    document.title = "Примеры новых и б/у авто — PK Motors";
    const meta = document.querySelector('meta[name="description"]') || document.createElement("meta");
    meta.setAttribute("name", "description");
    meta.setAttribute("content", "Примеры новых автомобилей и авто с пробегом из Кореи, Китая, США, Европы и ОАЭ с фильтром по стране, двигателю, цене и срокам.");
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
