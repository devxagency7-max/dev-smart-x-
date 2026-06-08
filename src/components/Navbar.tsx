"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Lenis from "lenis";
import LanguageSwitcher from "./LanguageSwitcher";
import DevXLogo from "./DevXLogo";
import { Menu, X } from "lucide-react";

// ── Section anchors — order matters (top → bottom) ─────────────────────────
const SECTIONS = [
  { key: "home",         anchor: "hero"         },
  { key: "about",        anchor: "about"        },
  { key: "solutions",    anchor: "solutions"    },
  { key: "projects",     anchor: "projects"     },
  { key: "clients",      anchor: "clients"      },
  { key: "testimonials", anchor: "testimonials" },
  { key: "process",      anchor: "process"      },
  { key: "getInTouch",   anchor: "contact"      },
];

// ── Lenis singleton shared across the app ──────────────────────────────────
let lenisInstance: Lenis | null = null;
export function getLenis() { return lenisInstance; }

export function scrollToSection(anchor: string) {
  const el = document.getElementById(anchor);
  if (!el) return;
  if (lenisInstance) {
    lenisInstance.scrollTo(el, { offset: -80, duration: 1.6, easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
  } else {
    el.scrollIntoView({ behavior: "smooth" });
  }
}

export default function Navbar() {
  const [isOpen,        setIsOpen]        = useState(false);
  const [scrolled,      setScrolled]      = useState(false);
  const [activeSection, setActiveSection] = useState("hero");
  const rafRef = useRef<number>(0);

  const locale   = useLocale();
  const t        = useTranslations("Nav");
  const pathname = usePathname();
  const router   = useRouter();

  const isHomePage = pathname === `/${locale}` || pathname === `/${locale}/`;

  // ── Boot Lenis on home page ───────────────────────────────────────────────
  useEffect(() => {
    if (!isHomePage) return;
    if (lenisInstance) lenisInstance.destroy();

    const lenis = new Lenis({
      duration: 1.4,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.8,
    });
    lenisInstance = lenis;

    const raf = (time: number) => { lenis.raf(time); rafRef.current = requestAnimationFrame(raf); };
    rafRef.current = requestAnimationFrame(raf);

    // Track active section via Lenis scroll event
    lenis.on("scroll", ({ scroll }: { scroll: number }) => {
      setScrolled(scroll > 30);
      // Find active section (last one whose top <= scroll + offset)
      let found = "hero";
      for (const s of SECTIONS) {
        const el = document.getElementById(s.anchor);
        if (el && scroll >= el.offsetTop - 140) found = s.anchor;
      }
      setActiveSection(found);
    });

    return () => {
      cancelAnimationFrame(rafRef.current);
      lenis.destroy();
      lenisInstance = null;
    };
  }, [isHomePage]);

  // Fallback scroll tracking for non-home pages
  useEffect(() => {
    if (isHomePage) return;
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHomePage]);

  // ── Click handler ──────────────────────────────────────────────────────────
  const handleNav = useCallback((e: React.MouseEvent, anchor: string) => {
    e.preventDefault();
    setIsOpen(false);

    if (isHomePage) {
      scrollToSection(anchor);
    } else {
      // Navigate home then scroll after load
      router.push(`/${locale}#${anchor}`);
    }
  }, [isHomePage, locale, router]);

  // Handle hash on arrival (when navigating from another page)
  useEffect(() => {
    if (!isHomePage) return;
    const hash = window.location.hash.replace("#", "");
    if (hash) {
      setTimeout(() => scrollToSection(hash), 600);
    }
  }, [isHomePage]);

  const navItems = [
    { key: "about",     anchor: "about"    },
    { key: "solutions", anchor: "solutions"},
    { key: "projects",  anchor: "projects" },
    { key: "clients",   anchor: "clients"  },
    { key: "process",   anchor: "process"  },
    { key: "getInTouch",anchor: "contact"  },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${
        scrolled
          ? "py-3 bg-[#02050A]/88 border-b border-[#0B1F3A]/70 backdrop-blur-xl shadow-[0_4px_30px_rgba(0,0,0,0.55)]"
          : "py-5 bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between gap-8">

        {/* Logo */}
        <button
          onClick={(e) => handleNav(e as any, "hero")}
          className="group transition-all duration-300 hover:scale-[1.02] flex items-center flex-shrink-0"
        >
          <DevXLogo className="h-32" />
        </button>

        {/* Desktop nav */}
        <div className="hidden lg:flex items-center gap-1 flex-1 justify-center">
          {navItems.map(item => {
            const isActive = isHomePage && activeSection === item.anchor;
            return (
              <button
                key={item.key}
                onClick={(e) => handleNav(e as any, item.anchor)}
                className={`relative px-4 py-2 text-[15px] font-semibold transition-all duration-200 font-syne rounded-lg whitespace-nowrap ${
                  isActive ? "text-[#5FA8FF]" : "text-white/55 hover:text-white/90"
                }`}
              >
                {t(item.key)}
                {isActive && (
                  <motion.div
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-lg -z-10"
                    style={{ background: "rgba(47, 111, 228,0.08)" }}
                    transition={{ type: "spring", bounce: 0.2, duration: 0.45 }}
                  />
                )}
                {isActive && (
                  <motion.div
                    layoutId="nav-line"
                    className="absolute bottom-0.5 left-3 right-3 h-[2px] rounded-full"
                    style={{ background: "linear-gradient(90deg,transparent,#5FA8FF,transparent)" }}
                    transition={{ type: "spring", bounce: 0.2, duration: 0.45 }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Right controls */}
        <div className="hidden lg:flex items-center gap-3 flex-shrink-0">
          <LanguageSwitcher />
          <div className="h-4 w-px bg-white/10" />
          {/* "Get In Touch" primary CTA */}
          <button
            onClick={(e) => handleNav(e as any, "contact")}
            className="px-6 py-2.5 text-[13px] font-bold rounded-full border border-[#2F6FE4]/40 bg-[#2F6FE4]/8 text-[#5FA8FF] hover:bg-[#2F6FE4] hover:text-white shadow-[0_0_14px_rgba(47, 111, 228,0.1)] hover:shadow-[0_0_24px_rgba(95, 168, 255,0.45)] transition-all duration-300 font-syne tracking-wider uppercase"
          >
            {t("getInTouch")}
          </button>
        </div>

        {/* Mobile controls */}
        <div className="lg:hidden flex items-center gap-3">
          <LanguageSwitcher />
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 rounded-xl border border-white/8 bg-white/[0.03] text-white hover:text-[#2F6FE4] hover:border-[#2F6FE4]/30 transition-all"
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{    opacity: 0, height: 0 }}
            transition={{ duration: 0.32, ease: [0.19, 1, 0.22, 1] as const }}
            className="lg:hidden overflow-hidden border-t border-white/5 bg-[#02050A]/96 backdrop-blur-2xl"
          >
            <div className="px-6 py-5 flex flex-col gap-1">
              {navItems.map((item, i) => {
                const isActive = isHomePage && activeSection === item.anchor;
                return (
                  <motion.button
                    key={item.key}
                    onClick={(e) => handleNav(e as any, item.anchor)}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.045, duration: 0.28 }}
                    className={`flex items-center justify-between py-3.5 border-b border-white/5 text-base font-syne font-semibold transition-colors ${
                      isActive ? "text-[#5FA8FF]" : "text-white/65 hover:text-white"
                    }`}
                  >
                    <span>{t(item.key)}</span>
                    {isActive && <div className="w-1.5 h-1.5 rounded-full bg-[#5FA8FF] shadow-[0_0_6px_#5FA8FF]" />}
                  </motion.button>
                );
              })}
              <motion.button
                onClick={(e) => handleNav(e as any, "contact")}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: navItems.length * 0.045 + 0.08 }}
                className="mt-4 w-full py-3.5 text-center text-sm font-bold rounded-full bg-[#2F6FE4] text-white shadow-[0_0_20px_rgba(47, 111, 228,0.35)] font-syne uppercase tracking-wider"
              >
                {t("getInTouch")}
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
