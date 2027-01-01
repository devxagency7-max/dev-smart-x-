import type { Metadata } from "next";
import { Outfit, Cairo } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollSmoother from "@/components/ScrollSmoother";
import AmbientBackdrop from "@/components/AmbientBackdrop";
import BrandIntro, { INTRO_SEEN_SCRIPT } from "@/components/BrandIntro";
import FloatingSocialDock from "@/components/FloatingSocialDock";
import { ScrollProgressBar } from "@/components/ScrollAnimations";
import { SITE } from "@/content/site";
import { SERVICES } from "@/content/services";
import "@/app/globals.css";

// Two faces instead of three: Outfit for Latin, Cairo for Arabic. Rubik was a
// third full Arabic + Latin family that only ever served as a fallback.
const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  weight: ["400", "600", "700", "900"],
  display: "swap",
});

const LOCALES = ["en", "ar"] as const;

// Both languages are rendered at build time. This is also what makes /ar
// actually Arabic: the page used to be cached without a locale, so next-intl
// fell back to English while <html dir="rtl"> still came from the URL.
export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const canonical = `${SITE.url}/${locale}`;

  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || SITE.url),
    title: SITE.seo.title,
    description: SITE.seo.description,
    keywords: SITE.seo.keywords,
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "48x48" },
        { url: "/icon1.png", type: "image/png" },
      ],
      apple: "/apple-icon.png",
    },
    other: { "apple-mobile-web-app-title": "Dev SmartX" },
    alternates: {
      canonical,
      languages: { en: `${SITE.url}/en`, ar: `${SITE.url}/ar` },
    },
    openGraph: {
      title: SITE.seo.title,
      description: SITE.seo.description,
      url: canonical,
      siteName: SITE.name,
      images: [{ url: SITE.seo.ogImage, width: 1200, height: 630, alt: "DevSmartX" }],
      locale: locale === "ar" ? "ar_EG" : "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: SITE.seo.title,
      description: SITE.seo.description,
      images: [SITE.seo.ogImage],
    },
  };
}

const sameAs = Object.values(SITE.socials);

const organizationLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "DevSmartX",
  alternateName: ["Dev Smart X", "DevSmart", "Dev Smart", "DevX", "ديف سمارت اكس", "ديف سمارت", "شركة ديف سمارت اكس"],
  url: SITE.url,
  logo: `${SITE.url}/logo.png`,
  email: SITE.email,
  sameAs,
  contactPoint: {
    "@type": "ContactPoint",
    telephone: SITE.phoneHref,
    email: SITE.email,
    contactType: "customer service",
    areaServed: ["EG", "SA", "AE"],
    availableLanguage: ["Arabic", "English"],
  },
  address: { "@type": "PostalAddress", addressLocality: "Beni Suef", addressCountry: "EG" },
  location: [
    { "@type": "Place", name: "DevSmartX — Beni Suef", address: { "@type": "PostalAddress", addressLocality: "Beni Suef", addressCountry: "EG" } },
    { "@type": "Place", name: "DevSmartX — Cairo", address: { "@type": "PostalAddress", addressLocality: "Cairo", addressCountry: "EG" } },
  ],
};

const localBusinessLd = {
  "@context": "https://schema.org",
  "@type": ["LocalBusiness", "ProfessionalService"],
  name: "DevSmartX",
  alternateName: ["Dev Smart X", "DevX", "ديف سمارت اكس", "شركة برمجة مصرية"],
  image: `${SITE.url}/logo.png`,
  url: SITE.url,
  telephone: SITE.phoneHref,
  email: SITE.email,
  address: { "@type": "PostalAddress", addressLocality: "Beni Suef", addressRegion: "Beni Suef", addressCountry: "EG" },
  areaServed: [
    { "@type": "City", name: "Beni Suef" },
    { "@type": "City", name: "Cairo" },
    { "@type": "Country", name: "Egypt" },
    { "@type": "Country", name: "Saudi Arabia" },
    { "@type": "Country", name: "UAE" },
  ],
  description:
    "شركة برمجة مصرية تبني المواقع والمتاجر وتطبيقات الموبايل وأنظمة الإدارة وحلول الذكاء الاصطناعي. Egyptian software company building websites, e-commerce, mobile apps, business systems and AI automation.",
  knowsAbout: [
    "Software Development", "E-commerce", "Mobile Apps", "Business Systems", "AI Automation",
    "Computer Vision", "OCR", "برمجة", "ذكاء اصطناعي", "تطبيقات موبايل",
  ],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Software & AI Services",
    itemListElement: SERVICES.map((s) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: s.title.en, alternateName: s.title.ar, description: s.description.en },
    })),
  },
};

const websiteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "DevSmartX",
  alternateName: ["Dev Smart X", "DevSmart", "DevX", "ديف سمارت اكس"],
  url: SITE.url,
  inLanguage: ["en", "ar"],
};

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!(LOCALES as readonly string[]).includes(locale)) notFound();

  setRequestLocale(locale);
  const messages = await getMessages({ locale });
  const dir = locale === "ar" ? "rtl" : "ltr";

  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  const clarityId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID;
  const gscId = process.env.NEXT_PUBLIC_GSC_VERIFICATION_ID;

  return (
    <html lang={locale} dir={dir} className={`${outfit.variable} ${cairo.variable}`} suppressHydrationWarning>
      <head>
        {/* Runs before first paint: a visitor who has already seen the intro
            this session skips the curtain entirely instead of waiting ~3s. */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_SEEN_SCRIPT }} />
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="preload" as="image" href="/logo.webp" type="image/webp" fetchPriority="high" />
        <link rel="alternate" type="text/plain" href="/llms.txt" title="LLM-readable site summary" />
        {gscId && gscId !== "your-google-search-console-verification-key" && (
          <meta name="google-site-verification" content={gscId} />
        )}
        {clarityId && clarityId !== "xxxxxxxxxx" && (
          <script
            dangerouslySetInnerHTML={{
              __html: `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${clarityId}");`,
            }}
          />
        )}
        {gaId && gaId !== "G-XXXXXXXXXX" && (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}></script>
            <script
              dangerouslySetInnerHTML={{
                __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`,
              }}
            />
          </>
        )}
        {[organizationLd, localBusinessLd, websiteLd].map((ld, i) => (
          <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
        ))}
      </head>
      <body className="digital-grid bg-background-dark min-h-screen text-foreground antialiased selection:bg-brand-blue-electric/20 selection:text-brand-blue-glow">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <ScrollProgressBar />
          <AmbientBackdrop />
          <ScrollSmoother />

          {/* id is the handle BrandIntro's CSS uses to hold the page back
              behind the curtain and settle it as the curtain parts. */}
          <div id="site-shell" className="relative z-10">
            <Navbar />
            <main className="min-h-screen">{children}</main>
            <Footer />
          </div>
          <FloatingSocialDock />
          <BrandIntro />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
