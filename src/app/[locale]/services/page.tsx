import { getServices } from "@/lib/data-service";
import type { Metadata } from "next";
import ServicesClientPage from "./ServicesClientPage";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Services | DevSmartX — AI & Software Engineering",
    description:
      "Explore DevSmartX's full range of AI solutions, enterprise software, automation pipelines, and digital transformation services.",
  };
}

export default async function ServicesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const services = await getServices();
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
              { "@type": "ListItem", position: 2, name: locale === "ar" ? "خدماتنا" : "Services", item: `https://devsmartx.com/${locale}/services` },
            ],
          }),
        }}
      />
      <ServicesClientPage services={services} />
    </>
  );
}
