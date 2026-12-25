import { setRequestLocale } from "next-intl/server";
import { pageMetadata } from "@/lib/page-meta";import SolutionsSection from "@/components/sections/SolutionsSection";
import TechStackSection from "@/components/sections/TechStackSection";
import ContactSection from "@/components/sections/ContactSection";
import PCBSeparator from "@/components/PCBSeparator";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return pageMetadata(locale, "/services",
    { en: "Services", ar: "خدماتنا" },
    { en: "Websites and e-commerce, mobile apps, business systems, AI automation, AI for hiring and documents, and computer vision — by DevSmartX.",
      ar: "مواقع ومتاجر، تطبيقات موبايل، أنظمة إدارة، أتمتة بالذكاء الاصطناعي، ذكاء اصطناعي للتوظيف والمستندات، والرؤية بالكاميرات — من DevSmartX." });
}

export default async function ServicesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <div className="pt-16">
      <SolutionsSection />
      <PCBSeparator />
      <TechStackSection />
      <PCBSeparator />
      <ContactSection />
    </div>
  );
}