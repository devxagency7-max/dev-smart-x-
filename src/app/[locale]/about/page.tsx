import { setRequestLocale } from "next-intl/server";
import { pageMetadata } from "@/lib/page-meta";import AboutSection from "@/components/sections/AboutSection";
import TechStackSection from "@/components/sections/TechStackSection";
import ContactSection from "@/components/sections/ContactSection";
import PCBSeparator from "@/components/PCBSeparator";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return pageMetadata(locale, "/about",
    { en: "About Us", ar: "إحنا مين" },
    { en: "DevSmartX is a software company from Beni Suef and Cairo building websites, mobile apps, business systems and AI automation for real businesses.",
      ar: "DevSmartX شركة برمجة من بني سويف والقاهرة بتبني مواقع وتطبيقات موبايل وأنظمة إدارة وأتمتة بالذكاء الاصطناعي لشركات حقيقية." });
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <div className="pt-16">
      <AboutSection />
      <PCBSeparator />
      <TechStackSection />
      <PCBSeparator />
      <ContactSection />
    </div>
  );
}