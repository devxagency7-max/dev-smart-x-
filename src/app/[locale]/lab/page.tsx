import { setRequestLocale } from "next-intl/server";
import LabSection from "@/components/sections/LabSection";
import ContactSection from "@/components/sections/ContactSection";
import PCBSeparator from "@/components/PCBSeparator";
import { pageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return pageMetadata(locale, "/lab",
    { en: "A glimpse of what we build: interactive websites and apps", ar: "نبذة من شغلنا: مواقع وتطبيقات تفاعلية" },
    { en: "Interactive 3D website and mobile app concepts by DevSmartX. Scroll, spin and try them live in your browser, then ask for one for your business.",
      ar: "تصميمات مواقع 3D وتطبيقات موبايل تفاعلية من DevSmartX. جرّبها لايف من المتصفح، واطلب زيها لمشروعك." });
}

export default async function LabPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <div className="pt-16">
      <LabSection page />
      <PCBSeparator />
      <ContactSection />
    </div>
  );
}
