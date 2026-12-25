"use client";

import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import DevXLogo from "./DevXLogo";
import { Mail, Phone, MapPin, MessageCircle } from "lucide-react";
import { SITE, mailtoLink, whatsappLink } from "@/content/site";
import { scrollToSection } from "./Navbar";
import SocialTooltipCard from "./SocialTooltipCard";

export default function Footer() {
  const locale = useLocale();
  const tNav = useTranslations("Nav");
  const isRtl = locale === "ar";
  const currentYear = new Date().getFullYear();

  const navLinks = [
    { label: tNav("about"),      anchor: "about"     },
    { label: tNav("solutions"),  anchor: "solutions" },
    { label: tNav("projects"),   anchor: "projects"  },
    { label: tNav("clients"),    anchor: "clients"   },
    { label: tNav("process"),    anchor: "process"   },
    { label: tNav("getInTouch"), anchor: "contact"   },
  ];

  const socialLinks = [
    {
      href: SITE.socials.facebook,
      label: "Facebook",
      gradientClass: "bg-[#1877F2]",
      accentColor: "#1877F2",
      username: "Dev X",
      followers: isRtl ? "تابعنا على فيسبوك" : "Follow us on Facebook",
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
        </svg>
      ),
    },
    {
      href: SITE.socials.instagram,
      label: "Instagram",
      gradientClass: "bg-gradient-to-br from-[#f09433] via-[#dc2743] to-[#bc1888]",
      accentColor: "#dc2743",
      username: "dev_smart_x",
      followers: isRtl ? "تابعنا على إنستجرام" : "Follow us on Instagram",
      icon: (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
        </svg>
      ),
    },
    {
      href: SITE.socials.tiktok,
      label: "TikTok",
      gradientClass: "bg-black",
      accentColor: "#25F4EE",
      username: "dev.x98",
      followers: isRtl ? "تابعنا على تيك توك" : "Follow us on TikTok",
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.34 6.34 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.78a4.85 4.85 0 0 1-1.01-.09z"/>
        </svg>
      ),
    },
    {
      href: SITE.socials.telegram,
      label: "Telegram",
      gradientClass: "bg-[#229ED9]",
      accentColor: "#229ED9",
      username: "DevSmartX",
      followers: isRtl ? "كلمنا على تيليجرام" : "Chat with us on Telegram",
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M12 .02c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.24-.213-.054-.33-.373-.112l-6.87 4.326-2.96-.924c-.643-.204-.657-.643.136-.953l11.57-4.46c.536-.196 1.006.128.832.953z"/>
        </svg>
      ),
    },
  ];

  return (
    <footer className="relative border-t border-brand-navy/60 overflow-hidden">
      {/* Top gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/30 to-transparent -z-10" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] ambient-light-blue -z-10 opacity-10 pointer-events-none" />
      <div className="absolute top-0 left-1/4 w-[300px] h-[300px] ambient-light-cyan -z-10 opacity-5 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 pt-16 pb-8">
        {/* Main grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 mb-14">

          {/* Brand column */}
          <div className="md:col-span-5 flex flex-col gap-5">
            <a
              href={`/${locale}`}
              className="group transition-all duration-300 transform hover:scale-[1.02] block w-fit"
            >
              <DevXLogo className="h-44" wordmark wordmarkClassName="text-3xl" pulse={false} />
            </a>

            <p className="text-sm text-white/45 leading-[1.85] font-dm-sans max-w-sm">
              {isRtl
                ? "شركة برمجة من بني سويف والقاهرة. بنعمل مواقع ومتاجر وتطبيقات وأنظمة إدارة وأتمتة بالذكاء الاصطناعي."
                : "A software company from Beni Suef and Cairo, Egypt. Websites, stores, mobile apps, business systems and AI automation."}
            </p>

            {/* Social links */}
            <div className="flex items-center gap-3 mt-1">
              {socialLinks.map((s) => (
                <SocialTooltipCard
                  key={s.label}
                  href={s.href}
                  name="DevSmartX"
                  username={s.username}
                  followers={s.followers}
                  avatarLetter="D"
                  label={s.label}
                  icon={s.icon}
                  gradientClass={s.gradientClass}
                  accentColor={s.accentColor}
                />
              ))}
            </div>
          </div>

          {/* Nav links */}
          <div className="md:col-span-3 flex flex-col gap-4">
            <h4 className="font-syne font-bold text-xs text-white uppercase tracking-[0.2em]">
              {isRtl ? "التنقل" : "Navigation"}
            </h4>
            <nav className="flex flex-col gap-2.5">
              {navLinks.map(link => (
                <button
                  key={link.anchor}
                  onClick={() => scrollToSection(link.anchor)}
                  className="text-sm text-white/45 hover:text-brand-blue-electric transition-colors font-dm-sans flex items-center gap-1.5 group w-fit text-left"
                >
                  <span className="w-0 group-hover:w-3 h-px bg-brand-blue-electric transition-all duration-300 overflow-hidden" />
                  {link.label}
                </button>
              ))}
              <Link
                href={`/${locale}/blog`}
                className="text-sm text-white/45 hover:text-brand-blue-electric transition-colors font-dm-sans flex items-center gap-1.5 group w-fit text-left"
              >
                <span className="w-0 group-hover:w-3 h-px bg-brand-blue-electric transition-all duration-300 overflow-hidden" />
                {isRtl ? "المدونة" : "Blog"}
              </Link>
            </nav>
          </div>

          {/* Contact info */}
          <div className="md:col-span-4 flex flex-col gap-4">
            <h4 className="font-syne font-bold text-xs text-white uppercase tracking-[0.2em]">
              {isRtl ? "تواصل معنا" : "Contact"}
            </h4>
            <div className="flex flex-col gap-3 font-dm-sans text-sm text-white/45">
              <a href={mailtoLink(isRtl ? "استفسار" : "Enquiry")} className="flex items-center gap-2.5 hover:text-brand-blue-electric transition-colors">
                <Mail className="w-4 h-4 text-brand-blue-glow shrink-0" />
                <span>{SITE.email}</span>
              </a>
              <a href={`tel:${SITE.phoneHref}`} className="flex items-center gap-2.5 hover:text-brand-blue-electric transition-colors">
                <Phone className="w-4 h-4 text-brand-blue-glow shrink-0" />
                <span dir="ltr">{SITE.phone}</span>
              </a>
              <a href={whatsappLink(isRtl ? "أهلاً DevSmartX" : "Hi DevSmartX")} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 hover:text-green-400 transition-colors">
                <MessageCircle className="w-4 h-4 text-green-400 shrink-0" />
                <span>{isRtl ? "واتساب" : "WhatsApp"}</span>
              </a>
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-brand-blue-glow shrink-0" />
                <span>{isRtl ? SITE.location.ar : SITE.location.en}</span>
              </div>
            </div>


          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/5 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="font-dm-sans text-xs text-white/30">
            &copy; {currentYear} DevSmartX. {isRtl ? "جميع الحقوق محفوظة." : "All rights reserved."}
          </p>

          <Link href={`/${locale}/portfolio`} className="font-dm-sans text-xs text-white/30 hover:text-white/60 transition-colors">
            {isRtl ? "كل المشاريع" : "All projects"}
          </Link>
        </div>
      </div>
    </footer>
  );
}
