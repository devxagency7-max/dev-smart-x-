import { setRequestLocale } from "next-intl/server";
import { pageMetadata } from "@/lib/page-meta";import ClientShowcaseSection from "@/components/sections/ClientShowcaseSection";
import TestimonialsSection from "@/components/sections/TestimonialsSection";
import PCBSeparator from "@/components/PCBSeparator";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return pageMetadata(locale, "/clients",
    { en: "Our Clients", ar: "عملاءنا" },
    { en: "TAQA Arabia, 545, Khaleek Qoraeb, Top Service, Al-Aqsa Contracting and Nahda Beni Suef — the companies DevSmartX builds for.",
      ar: "طاقة عربية، 545، خليك قريب، توب سيرفس، الأقصى للمقاولات ومؤسسة نهضة بني سويف — الشركات اللي DevSmartX بتبنيلها." });
}

export default async function ClientsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <div className="pt-16">
      <ClientShowcaseSection />
      <PCBSeparator />
      <TestimonialsSection />
    </div>
  );
}