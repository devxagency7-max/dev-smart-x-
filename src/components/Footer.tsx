"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import DevXLogo from "./DevXLogo";
import { Mail, Phone, MapPin, ArrowUpRight } from "lucide-react";
import { scrollToSection } from "./Navbar";
import SocialTooltipCard from "./SocialTooltipCard";

export default function Footer() {
  const locale = useLocale();
  const tNav = useTranslations("Nav");
  const isRtl = locale === "ar";
  const currentYear = new Date().getFullYear();
  const router = useRouter();
  const secretClicks = useRef(0);
  const secretTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSecretClick = () => {
    secretClicks.current += 1;
    if (secretTimer.current) clearTimeout(secretTimer.current);
    if (secretClicks.current >= 5) {
      secretClicks.current = 0;
      router.push("/admin/login");
      return;
    }
    secretTimer.current = setTimeout(() => { secretClicks.current = 0; }, 1500);
  };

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
      href: "https://www.facebook.com/profile.php?id=61583095754836",
      label: "Facebook",
      gradientClass: "bg-[#1877F2]",
      accentColor: "#1877F2",
      username: "Dev X",
      followers: "Follow us on Facebook",
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
        </svg>
      ),
    },
    {
      href: "https://www.instagram.com/dev_smart_x/",
      label: "Instagram",
      gradientClass: "bg-gradient-to-br from-[#f09433] via-[#dc2743] to-[#bc1888]",
      accentColor: "#dc2743",
      username: "dev_smart_x",
      followers: "Follow us on Instagram",
      icon: (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
        </svg>
      ),
    },
    {
      href: "https://www.tiktok.com/@dev.x98",
      label: "TikTok",
      gradientClass: "bg-black",
      accentColor: "#25F4EE",
      username: "dev.x98",
      followers: "Follow us on TikTok",
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.34 6.34 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.78a4.85 4.85 0 0 1-1.01-.09z"/>
        </svg>
      ),
    },
    {
      href: "https://t.me/+201107130093",
      label: "Telegram",
      gradientClass: "bg-[#229ED9]",
      accentColor: "#229ED9",
      username: "t.me/+201107130093",
      followers: "Chat with us on Telegram",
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
                ? "شركة هندسة برمجيات وذكاء اصطناعي عالية المستوى تتخذ من القاهرة مقراً لها. نصمم أنظمة مؤسسية ذكية تتجاوز الحدود."
                : "Cairo-based AI & software systems engineering firm. We build intelligent enterprise platforms that redefine what's operationally possible."}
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
              <a
                href="https://mail.google.com/mail/?view=cm&fs=1&to=info@devsmartx.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 hover:text-brand-blue-electric transition-colors group"
              >
                <Mail className="w-4 h-4 text-brand-blue-glow shrink-0 group-hover:drop-shadow-[0_0_6px_rgba(95, 168, 255, 0.6)] transition-all" />
                <span>info@devsmartx.com</span>
              </a>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-brand-blue-glow shrink-0" />
                <span dir="ltr">+20 11 07130093</span>
              </div>
            </div>


          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/5 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="font-dm-sans text-xs text-white/30">
            &copy; {currentYear} <span onClick={handleSecretClick} className="cursor-default select-none">DevSmartX</span>. {isRtl ? "جميع الحقوق محفوظة." : "All rights reserved."}
          </p>

          <div className="flex items-center gap-1 font-dm-sans text-xs text-white/20">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-blue-electric animate-pulse" />
            <span>{isRtl ? "جميع الأنظمة تعمل بكفاءة" : "All systems operational"}</span>
          </div>

          <div className="flex items-center gap-5 font-dm-sans text-xs text-white/30">
            <a href="#" className="hover:text-white/60 transition-colors">
              {isRtl ? "سياسة الخصوصية" : "Privacy Policy"}
            </a>
            <a href="#" className="hover:text-white/60 transition-colors">
              {isRtl ? "الشروط والأحكام" : "Terms of Service"}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
