import type { Metadata } from "next";
import { Outfit, Rubik, Cairo } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import { getSettings, getSiteConfig } from "@/lib/data-service";
import MaintenanceScreen from "@/components/MaintenanceScreen";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollSmoother from "@/components/ScrollSmoother";
import AmbientBackdrop from "@/components/AmbientBackdrop";
import BrandIntro from "@/components/BrandIntro";
import FloatingSocialDock from "@/components/FloatingSocialDock";
import { ScrollProgressBar } from "@/components/ScrollAnimations";
import "@/app/globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  display: "swap",
});

const rubik = Rubik({
  subsets: ["arabic", "latin"],
  variable: "--font-rubik",
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  weight: ["400", "600", "700", "900"],
  display: "swap",
});

// Dynamic metadata using Next.js Metadata API
export async function generateMetadata({ 
  params 
}: { 
  params: Promise<{ locale: string }> 
}): Promise<Metadata> {
  const { locale } = await params;
  const settings = await getSettings();

  const title = settings.seo.defaultTitle;
  const description = settings.seo.defaultDescription;
  const canonical = `https://devsmartx.com/${locale}`;

  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://devsmartx.com"),
    title,
    description,
    keywords: settings.seo.keywords,
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "48x48" },
        { url: "/icon1.png", type: "image/png" },
      ],
      apple: "/apple-icon.png",
    },
    other: {
      "apple-mobile-web-app-title": "Dev SmartX",
    },
    alternates: {
      canonical,
      languages: {
        en: "https://devsmartx.com/en",
        ar: "https://devsmartx.com/ar",
      },
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: settings.companyName,
      images: [
        {
          url: settings.seo.ogImage,
          width: 1200,
          height: 630,
          alt: "DevSmartX Cinematic AI Showcase",
        },
      ],
      locale: locale === "ar" ? "ar_EG" : "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [settings.seo.ogImage],
    },
  };
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // Validate locale
  if (!["en", "ar"].includes(locale)) {
    notFound();
  }

  // Load next-intl messages
  const messages = await getMessages();
  const [settings, siteConfig] = await Promise.all([getSettings(), getSiteConfig()]);

  const dir = locale === "ar" ? "rtl" : "ltr";

  // Environment variables for tracking
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  const clarityId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID;
  const gscId = process.env.NEXT_PUBLIC_GSC_VERIFICATION_ID;

  return (
    <html lang={locale} dir={dir} className={`${outfit.variable} ${rubik.variable} ${cairo.variable}`}>
      <head>
        <link rel="manifest" href="/manifest.webmanifest" />
        {/* The intro curtain holds the page until this decodes — fetch it
            with the document, not after the bundle. */}
        <link rel="preload" as="image" href="/logo.png" fetchPriority="high" />
        <link rel="alternate" type="text/plain" href="/llms.txt" title="LLM-readable site summary" />
        <meta property="og:site_name" content="Dev SmartX" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              "name": "Dev SmartX",
              "alternateName": "DevSmartX",
              "url": "https://www.devsmartx.com/"
            })
          }}
        />
        {/* Google Search Console verification */}
        {gscId && gscId !== "your-google-search-console-verification-key" && (
          <meta name="google-site-verification" content={gscId} />
        )}

        {/* Microsoft Clarity Script */}
        {clarityId && clarityId !== "xxxxxxxxxx" && (
          <script
            dangerouslySetInnerHTML={{
              __html: `
                (function(c,l,a,r,i,t,y){
                    c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                    t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                    y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
                })(window,document,"clarity","script","${clarityId}");
              `,
            }}
          />
        )}

        {/* Google Analytics 4 Script */}
        {gaId && gaId !== "G-XXXXXXXXXX" && (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}></script>
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', '${gaId}');
                `,
              }}
            />
          </>
        )}

        {/* Schema.org Organization JSON-LD */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              "name": "DevSmartX",
              "alternateName": ["Dev Smart X", "DevSmart", "Dev Smart", "DevX", "DevX AI", "ديف سمارت اكس", "ديف سمارت", "شركة ديف سمارت اكس"],
              "url": "https://devsmartx.com",
              "logo": "https://devsmartx.com/logo.png",
              "sameAs": [
                "https://www.facebook.com/profile.php?id=61583095754836",
                "https://www.instagram.com/dev_smart_x/",
                "https://www.tiktok.com/@dev.x98",
                "https://t.me/+201107130093"
              ],
              "contactPoint": {
                "@type": "ContactPoint",
                "telephone": "+201107130093",
                "contactType": "customer service",
                "areaServed": "ME",
                "availableLanguage": ["Arabic", "English"]
              },
              "address": {
                "@type": "PostalAddress",
                "streetAddress": "Technology Village",
                "addressLocality": "Cairo",
                "addressCountry": "EG"
              },
              "location": [
                {
                  "@type": "Place",
                  "name": "DevSmartX — Cairo",
                  "address": { "@type": "PostalAddress", "addressLocality": "Cairo", "addressCountry": "EG" }
                },
                {
                  "@type": "Place",
                  "name": "DevSmartX — Beni Suef",
                  "address": { "@type": "PostalAddress", "addressLocality": "Beni Suef", "addressCountry": "EG" }
                }
              ]
            })
          }}
        />

        {/* Brand JSON-LD — branded-search dominance */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Brand",
              "name": "DevSmartX",
              "alternateName": ["Dev Smart X", "DevSmart", "Dev Smart", "DevX", "DevX AI", "ديف سمارت اكس", "ديف سمارت"],
              "url": "https://devsmartx.com",
              "logo": "https://devsmartx.com/logo.png"
            })
          }}
        />

        {/* LocalBusiness JSON-LD */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": ["LocalBusiness", "ProfessionalService"],
              "name": "DevSmartX",
              "alternateName": ["Dev Smart X", "DevSmart", "DevX", "ديف سمارت اكس", "شركة ديف سمارت اكس", "شركة برمجة مصرية"],
              "image": "https://devsmartx.com/logo.png",
              "url": "https://devsmartx.com",
              "telephone": "+201107130093",
              "email": "info@devsmartx.com",
              "priceRange": "$$",
              "currenciesAccepted": "EGP, USD",
              "paymentAccepted": "Bank Transfer, Cash",
              "address": {
                "@type": "PostalAddress",
                "streetAddress": "Building 42, Technology Village",
                "addressLocality": "Cairo",
                "addressRegion": "Cairo",
                "addressCountry": "EG"
              },
              "geo": {
                "@type": "GeoCoordinates",
                "latitude": "30.0444",
                "longitude": "31.2357"
              },
              "areaServed": [
                { "@type": "City", "name": "Cairo" },
                { "@type": "City", "name": "Beni Suef" },
                { "@type": "Country", "name": "Egypt" },
                { "@type": "Country", "name": "Saudi Arabia" },
                { "@type": "Country", "name": "UAE" },
                { "@type": "AdministrativeArea", "name": "MENA" }
              ],
              "description": "شركة برمجة مصرية متخصصة في حلول الذكاء الاصطناعي وتطوير البرمجيات. Egyptian software company building AI systems, enterprise platforms, automation solutions, SaaS products, and mobile apps in Cairo and Beni Suef, Egypt.",
              "knowsAbout": [
                "Artificial Intelligence", "Machine Learning", "Software Development",
                "Enterprise Software", "Digital Transformation", "AI Automation",
                "Computer Vision", "Natural Language Processing", "ERP Systems",
                "برمجة", "ذكاء اصطناعي", "تحول رقمي"
              ],
              "hasOfferCatalog": {
                "@type": "OfferCatalog",
                "name": "AI & Software Services",
                "itemListElement": [
                  { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "AI Agents & Assistants", "name_ar": "وكلاء الذكاء الاصطناعي" } },
                  { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Custom Software Development", "name_ar": "تطوير البرمجيات المخصصة" } },
                  { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Enterprise ERP Systems", "name_ar": "أنظمة ERP المؤسسية" } },
                  { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Computer Vision Systems", "name_ar": "أنظمة الرؤية الحاسوبية" } },
                  { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Digital Transformation", "name_ar": "التحول الرقمي" } }
                ]
              }
            })
          }}
        />

        {/* WebSite JSON-LD with SearchAction */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              "name": "DevSmartX",
              "alternateName": ["Dev Smart X", "DevSmart", "DevX", "ديف سمارت اكس"],
              "url": "https://devsmartx.com",
              "inLanguage": ["en", "ar"],
              "potentialAction": {
                "@type": "SearchAction",
                "target": "https://devsmartx.com/en/blog?q={search_term_string}",
                "query-input": "required name=search_term_string"
              }
            })
          }}
        />
      </head>
      <body
        className="digital-grid bg-background-dark min-h-screen text-foreground antialiased selection:bg-brand-blue-electric/20 selection:text-brand-blue-glow"
        style={{
          // Set from the admin console's Appearance tab.
          ["--brand-primary" as string]: siteConfig.primaryColor || "#0a1628",
          ["--brand-accent" as string]: siteConfig.accentColor || "#00d4ff",
        } as React.CSSProperties}
      >
        {siteConfig.maintenanceMode ? (
          <MaintenanceScreen
            locale={locale}
            message={(siteConfig as { maintenanceMessage?: string }).maintenanceMessage}
            companyName={settings.companyName}
          />
        ) : (
        <NextIntlClientProvider messages={messages}>
          <ScrollProgressBar />
          <AmbientBackdrop />
          <ScrollSmoother />

          {/* id is the handle BrandIntro's CSS uses to hold the page back
              behind the curtain and settle it as the curtain parts. */}
          <div id="site-shell" className="relative z-10">
            <Navbar />
            <main className="min-h-screen">
              {children}
            </main>
            <Footer />
          </div>
          <FloatingSocialDock settings={settings} />
          <BrandIntro />
        </NextIntlClientProvider>
        )}
      </body>
    </html>
  );
}
