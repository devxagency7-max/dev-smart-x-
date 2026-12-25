import { setRequestLocale } from "next-intl/server";
import { pageMetadata } from "@/lib/page-meta";import ProjectsSection from "@/components/sections/ProjectsSection";
import ContactSection from "@/components/sections/ContactSection";
import PCBSeparator from "@/components/PCBSeparator";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return pageMetadata(locale, "/portfolio",
    { en: "Our Work", ar: "شغلنا" },
    { en: "Real projects by DevSmartX: the 545 online store, the Khaleek Qoraeb app, TAQA safety detection and contract analysis, and AI automation for HR and construction.",
      ar: "مشاريع حقيقية من DevSmartX: متجر 545، تطبيق خليك قريب، كشف مخالفات السلامة وتحليل العقود لطاقة، وأتمتة بالذكاء الاصطناعي للتوظيف والمقاولات." });
}

export default async function PortfolioPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <div className="pt-16">
      <ProjectsSection />
      <PCBSeparator />
      <ContactSection />
    </div>
  );
}