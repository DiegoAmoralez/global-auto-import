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
import VipCalculatorPage from "./pages/VipCalculatorPage.tsx";
import CarsPage from "./pages/CarsPage.tsx";
import InStockPage from "./pages/InStockPage.tsx";
import FaqPage from "./pages/FaqPage.tsx";
import Index from "./pages/Index.tsx";
import LegalPage from "./pages/LegalPage.tsx";
import NotFound from "./pages/NotFound.tsx";
import Region from "./pages/Region.tsx";
import { LEGAL_PATHS } from "@/lib/legal/routes";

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
              <Route path="/faq" element={<FaqPage />} />
              <Route path="/vip_calculator" element={<VipCalculatorPage />} />
              <Route path="/admin" element={<Admin />} />
              <Route path={LEGAL_PATHS.privacy} element={<LegalPage />} />
              <Route path={LEGAL_PATHS.terms} element={<LegalPage />} />
              <Route path={LEGAL_PATHS.userAgreement} element={<LegalPage />} />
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
