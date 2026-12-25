import { setRequestLocale } from "next-intl/server";
import { pageMetadata } from "@/lib/page-meta";import ContactSection from "@/components/sections/ContactSection";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return pageMetadata(locale, "/contact",
    { en: "Contact Us", ar: "تواصل معنا" },
    { en: "Start your project with DevSmartX on WhatsApp, by email or by phone. We reply the same day.",
      ar: "ابدأ مشروعك مع DevSmartX على واتساب أو بالإيميل أو بالتليفون. بنرد في نفس اليوم." });
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <div className="pt-16">
      <ContactSection />
    </div>
  );
}