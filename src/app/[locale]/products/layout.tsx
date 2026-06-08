import type { Metadata } from "next";

const PRODUCT_NAMES = ["ContractAI", "VisionGuard", "RecruitX", "ERPCoreX"];

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === "ar";
  const title = isAr
    ? "منتجاتنا | DevSmartX — حلول وأنظمة ذكاء اصطناعي جاهزة"
    : "Products | DevSmartX — AI-Powered Software Products";
  const description = isAr
    ? "اكتشف منتجات DevSmartX الجاهزة من أنظمة ذكاء اصطناعي وحلول SaaS وأدوات أتمتة مصممة لتسريع نمو أعمالك."
    : "Explore DevSmartX's ready-made AI systems, SaaS solutions, and automation tools engineered to accelerate your business growth.";
  const canonical = `https://devsmartx.com/${locale}/products`;

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: { en: "https://devsmartx.com/en/products", ar: "https://devsmartx.com/ar/products" },
    },
    openGraph: { title, description, url: canonical, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ProductsLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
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
              { "@type": "ListItem", position: 2, name: locale === "ar" ? "منتجاتنا" : "Products", item: `https://devsmartx.com/${locale}/products` },
            ],
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            itemListElement: PRODUCT_NAMES.map((name, i) => ({
              "@type": "ListItem",
              position: i + 1,
              item: {
                "@type": "SoftwareApplication",
                name,
                applicationCategory: "BusinessApplication",
                operatingSystem: "Web",
                brand: { "@type": "Brand", name: "DevSmartX" },
                url: `https://devsmartx.com/${locale}/products`,
              },
            })),
          }),
        }}
      />
      {children}
    </>
  );
}
