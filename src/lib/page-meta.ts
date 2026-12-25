import type { Metadata } from "next";
import { SITE, type Bilingual } from "@/content/site";

/** Title, description, canonical URL and language alternates for one page. */
export function pageMetadata(locale: string, path: string, title: Bilingual, description: Bilingual): Metadata {
  const isAr = locale === "ar";
  const t = `${isAr ? title.ar : title.en} | ${SITE.name}`;
  const d = isAr ? description.ar : description.en;
  const canonical = `${SITE.url}/${locale}${path}`;
  return {
    title: t,
    description: d,
    alternates: {
      canonical,
      languages: { en: `${SITE.url}/en${path}`, ar: `${SITE.url}/ar${path}`, "x-default": `${SITE.url}/en${path}` },
    },
    openGraph: { title: t, description: d, url: canonical, type: "website", images: [SITE.seo.ogImage] },
    twitter: { card: "summary_large_image", title: t, description: d },
  };
}
