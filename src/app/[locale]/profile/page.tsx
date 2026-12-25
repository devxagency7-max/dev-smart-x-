import { setRequestLocale } from "next-intl/server";
import { pageMetadata } from "@/lib/page-meta";import ProfileSection from "@/components/sections/ProfileSection";
import ContactSection from "@/components/sections/ContactSection";
import PCBSeparator from "@/components/PCBSeparator";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return pageMetadata(locale, "/profile",
    { en: "Company Profile", ar: "ملف الشركة" },
    { en: "Download the DevSmartX company profile: what we build, how we work and the projects behind it.",
      ar: "حمّل ملف شركة DevSmartX: بنبني إيه، وبنشتغل إزاي، والمشاريع اللي ورا الكلام." });
}

export default async function ProfilePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <div className="pt-16">
      <ProfileSection />
      <PCBSeparator />
      <ContactSection />
    </div>
  );
}