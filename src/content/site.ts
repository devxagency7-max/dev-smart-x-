// ─────────────────────────────────────────────────────────────────────────────
//  Company facts — the one place the site reads them from.
//
//  There is no CMS and no admin console any more: to change a phone number,
//  a figure or a link, edit it here and redeploy.
// ─────────────────────────────────────────────────────────────────────────────

export type Bilingual = { en: string; ar: string };

export const SITE = {
  name: "DevSmartX",
  url: "https://devsmartx.com",
  email: "info@devsmartx.com",
  /** Shown to people. */
  phone: "+20 110 713 0093",
  /** Used in tel: links. */
  phoneHref: "+201107130093",
  /** International format without "+", as wa.me expects it. */
  whatsapp: "201107130093",
  companyProfilePdfUrl:
    "https://res.cloudinary.com/dlwqxcsle/image/upload/v1782071738/DevSmartX_Company_Profile-_u2oagx.pdf",

  socials: {
    facebook: "https://www.facebook.com/profile.php?id=61583095754836",
    instagram: "https://www.instagram.com/dev_smart_x/",
    tiktok: "https://www.tiktok.com/@dev.x98",
    telegram: "https://t.me/+201107130093",
    linkedin: "https://linkedin.com/company/devsmartx",
  },

  location: {
    en: "Beni Suef & Cairo, Egypt",
    ar: "بني سويف والقاهرة، مصر",
  } as Bilingual,

  heroSubtitle: {
    en: "Websites, mobile apps, business systems and AI automation — built for real companies and running in production today.",
    ar: "مواقع وتطبيقات موبايل وأنظمة إدارة وأتمتة بالذكاء الاصطناعي — مبنية لشركات حقيقية وشغّالة فعلاً اليوم.",
  } as Bilingual,

  seo: {
    title: "DevSmartX — شركة برمجة وذكاء اصطناعي في مصر | Software & AI Company Egypt",
    description:
      "DevSmartX — شركة برمجة مصرية تبني المواقع والمتاجر الإلكترونية وتطبيقات الموبايل وأنظمة الإدارة وحلول الذكاء الاصطناعي. Egyptian software company building websites, e-commerce, mobile apps, business systems and AI automation.",
    keywords:
      "شركة برمجة مصرية, شركة برمجة بني سويف, برمجة تطبيقات موبايل, تصميم متاجر إلكترونية, أنظمة إدارة, ذكاء اصطناعي مصر, أتمتة الأعمال, DevSmartX, software company Egypt, AI company Egypt, e-commerce development Egypt, mobile app development Egypt, custom software Egypt",
    ogImage: "/og-image.jpeg",
  },
};

/**
 * The four figures in the hero and the About section. Every one of them can
 * be pointed at: the project count is the company's own record, 15K+ is the
 * case load on the Nahda Beni Suef system, the sectors are the ones listed in
 * src/content/projects.ts, and the years run from the team's first client
 * work in 2023.
 */
export const STATS: { value: string; label: Bilingual }[] = [
  { value: "25+", label: { en: "Projects delivered", ar: "مشروع مُسلَّم" } },
  { value: "15K+", label: { en: "Cases run on systems we built", ar: "حالة تُدار على أنظمة بنيناها" } },
  { value: "6", label: { en: "Industries served", ar: "قطاعات خدمناها" } },
  { value: "3+", label: { en: "Years shipping software", ar: "سنين من التسليم" } },
];

/** Builds a WhatsApp link with the message already typed in. */
export function whatsappLink(message: string): string {
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`;
}

/** Builds a mailto link with subject and body filled in. */
export function mailtoLink(subject: string, body = ""): string {
  const params = new URLSearchParams({ subject, body });
  // URLSearchParams encodes spaces as "+", which mail clients show literally.
  return `mailto:${SITE.email}?${params.toString().replace(/\+/g, "%20")}`;
}
