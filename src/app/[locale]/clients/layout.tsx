import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === "ar";
  const title = isAr
    ? "عملاؤنا | DevSmartX — قصص نجاح وآراء العملاء"
    : "Our Clients | DevSmartX — Success Stories & Testimonials";
  const description = isAr
    ? "تعرّف على الشركات التي تثق بـ DevSmartX، واطّلع على آراء عملائنا وتجاربهم في العمل معنا."
    : "Meet the companies that trust DevSmartX and read what our clients say about working with us.";
  const canonical = `https://devsmartx.com/${locale}/clients`;

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: { en: "https://devsmartx.com/en/clients", ar: "https://devsmartx.com/ar/clients" },
    },
    openGraph: { title, description, url: canonical, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ClientsLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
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
              { "@type": "ListItem", position: 2, name: locale === "ar" ? "عملاؤنا" : "Clients", item: `https://devsmartx.com/${locale}/clients` },
            ],
          }),
        }}
      />
      {children}
    </>
  );
}
