import { useEffect } from "react";
import { Cars } from "@/components/site/Cars";

const CarsPage = () => {
  useEffect(() => {
    document.title = "Примеры новых и б/у авто — PKMOTORS";
    const meta = document.querySelector('meta[name="description"]') || document.createElement("meta");
    meta.setAttribute("name", "description");
    meta.setAttribute("content", "Примеры новых автомобилей и авто с пробегом из Кореи, Китая, США, Европы и ОАЭ с фильтром по стране, двигателю, цене и срокам.");
    document.head.appendChild(meta);
  }, []);

  return <Cars />;
};

export default CarsPage;
