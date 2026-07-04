import { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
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

  return <LegalDocumentLayout document={legalDocument} />;
};

export default LegalPage;
