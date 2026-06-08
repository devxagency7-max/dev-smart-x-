import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === "ar";
  const title = isAr
    ? "من نحن | DevSmartX — شركة هندسة برمجيات وذكاء اصطناعي"
    : "About Us | DevSmartX — AI & Software Engineering Firm";
  const description = isAr
    ? "تعرّف على فريق DevSmartX، رؤيتنا، ومسيرتنا في بناء أنظمة ذكاء اصطناعي وحلول برمجية مؤسسية من القاهرة إلى العالم."
    : "Meet the DevSmartX team, our story, and our mission to engineer intelligent enterprise platforms from Cairo to the world.";
  const canonical = `https://devsmartx.com/${locale}/about`;

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: { en: "https://devsmartx.com/en/about", ar: "https://devsmartx.com/ar/about" },
    },
    openGraph: { title, description, url: canonical, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function AboutLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: locale === "ar" ? "الرئيسية" : "Home", item: `https://devsmartx.com/${locale}` },
              { "@type": "ListItem", position: 2, name: locale === "ar" ? "من نحن" : "About", item: `https://devsmartx.com/${locale}/about` },
            ],
          }),
        }}
      />
      {children}
    </>
  );
}
