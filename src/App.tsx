import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CmsProvider } from "@/lib/cms/CmsProvider";
import { ScrollToTop } from "@/components/ScrollToTop";
import { PageTransition } from "@/components/site/PageTransition";
import Admin from "./pages/Admin.tsx";
import CalculatorPage from "./pages/CalculatorPage.tsx";
import CarsPage from "./pages/CarsPage.tsx";
import InStockPage from "./pages/InStockPage.tsx";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import Region from "./pages/Region.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <CmsProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route element={<PageTransition />}>
              <Route path="/" element={<Index />} />
              <Route path="/cars" element={<CarsPage />} />
              <Route path="/in-stock" element={<InStockPage />} />
              <Route path="/calculator" element={<CalculatorPage />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/:slug" element={<Region />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </CmsProvider>
  </QueryClientProvider>
);

export default App;
