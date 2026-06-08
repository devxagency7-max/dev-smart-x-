import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === "ar";
  const title = isAr
    ? "أعمالنا | DevSmartX — معرض المشاريع والحلول التقنية"
    : "Portfolio | DevSmartX — Our Projects & Engineering Work";
  const description = isAr
    ? "استعرض مشاريع DevSmartX في الذكاء الاصطناعي، الأتمتة، منصات الويب، وتطبيقات الجوال، وتعرّف على نتائج أعمالنا الفعلية."
    : "Browse DevSmartX's portfolio of AI solutions, automation pipelines, web platforms, and mobile apps — real results from real projects.";
  const canonical = `https://devsmartx.com/${locale}/portfolio`;

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: { en: "https://devsmartx.com/en/portfolio", ar: "https://devsmartx.com/ar/portfolio" },
    },
    openGraph: { title, description, url: canonical, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function PortfolioLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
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
              { "@type": "ListItem", position: 2, name: locale === "ar" ? "أعمالنا" : "Portfolio", item: `https://devsmartx.com/${locale}/portfolio` },
            ],
          }),
        }}
      />
      {children}
    </>
  );
}
