import { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { ChatWidget } from "@/components/site/ChatWidget";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { LegalDocumentLayout } from "@/components/site/LegalDocumentLayout";
import { getLegalCompanyInfo, getLegalDocumentByPath } from "@/lib/legal/getLegalDocument";
import { useCms } from "@/lib/cms/useCms";

const LegalPage = () => {
  const { pathname } = useLocation();
  const { content } = useCms();
  const company = getLegalCompanyInfo(content.siteSettings);
  const legalDocument = getLegalDocumentByPath(pathname);

  useEffect(() => {
    if (!legalDocument) return;
    document.title = `${legalDocument.title} — ${company.brandName}`;
    const meta = document.querySelector('meta[name="description"]') || document.createElement("meta");
    meta.setAttribute("name", "description");
    meta.setAttribute("content", legalDocument.metaDescription);
    if (!meta.parentElement) document.head.appendChild(meta);
  }, [legalDocument, company.brandName]);

  if (!legalDocument) return <Navigate to="/" replace />;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <LegalDocumentLayout document={legalDocument} />
      </main>
      <Footer />
      <ChatWidget />
    </div>
  );
};

export default LegalPage;
