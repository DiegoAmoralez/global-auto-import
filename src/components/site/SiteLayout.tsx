import { Outlet } from "react-router-dom";
import { ChatWidget } from "@/components/site/ChatWidget";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";

/** Общая оболочка: шапка, чат и подвал не пересоздаются при смене страницы. */
export const SiteLayout = () => (
  <div className="flex min-h-dvh flex-col bg-background">
    <Header />
    <main className="flex-1">
      <Outlet />
    </main>
    <Footer />
    <ChatWidget />
  </div>
);
