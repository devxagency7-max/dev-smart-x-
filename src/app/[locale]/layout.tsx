import type { Metadata } from "next";
import { Space_Grotesk, Inter } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import { getSettings } from "@/lib/data-service";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollSmoother from "@/components/ScrollSmoother";
import GlobalNetworkCanvas from "@/components/GlobalNetworkCanvas";
import BrandSignature from "@/components/BrandSignature";
import GlobalAICore from "@/components/GlobalAICore";
import FloatingSocialDock from "@/components/FloatingSocialDock";
import { ScrollProgressBar, CursorGlow } from "@/components/ScrollAnimations";
import "@/app/globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-syne",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  weight: ["400", "500", "600", "700"],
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
    icons: {
      icon: "/logo-circle.png",
      shortcut: "/logo-circle.png",
      apple: "/logo-circle.png",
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
  const settings = await getSettings();

  const dir = locale === "ar" ? "rtl" : "ltr";

  // Environment variables for tracking
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  const clarityId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID;
  const gscId = process.env.NEXT_PUBLIC_GSC_VERIFICATION_ID;

  return (
    <html lang={locale} dir={dir} className={`${spaceGrotesk.variable} ${inter.variable}`}>
      <head>
        <link rel="manifest" href="/manifest.webmanifest" />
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
              }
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
              "@type": "LocalBusiness",
              "name": "DevSmartX",
              "alternateName": ["Dev Smart X", "DevSmart", "DevX", "ديف سمارت اكس"],
              "image": "https://devsmartx.com/logo.png",
              "url": "https://devsmartx.com",
              "telephone": "+201107130093",
              "priceRange": "$$",
              "address": {
                "@type": "PostalAddress",
                "streetAddress": "Technology Village",
                "addressLocality": "Cairo",
                "addressCountry": "EG"
              },
              "areaServed": ["Egypt", "MENA"],
              "description": "AI & Software Engineering company in Cairo, Egypt — building AI systems, enterprise platforms, automation solutions, SaaS products, and mobile apps."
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
      <body className="digital-grid bg-background-dark min-h-screen text-foreground antialiased selection:bg-brand-blue-electric/20 selection:text-brand-blue-glow">
        <NextIntlClientProvider messages={messages}>
          <ScrollProgressBar />
          <CursorGlow />
          <BrandSignature />
          <GlobalNetworkCanvas />
          <GlobalAICore />
          <ScrollSmoother />

          <div className="relative z-10">
            <Navbar />
            <main className="min-h-screen">
              {children}
            </main>
            <Footer />
          </div>
          <FloatingSocialDock settings={settings} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
