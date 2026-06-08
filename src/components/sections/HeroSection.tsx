"use client";

import { useRef, useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { motion } from "framer-motion";
import { gsap } from "gsap";
import AICoreWrapper from "@/components/AICoreWrapper";
import Link from "next/link";
import { ArrowRight, Sparkles, ChevronDown, Lock } from "lucide-react";

interface HeroSectionProps {
  settings: any;
  siteConfig: any;
}

export default function HeroSection({ settings, siteConfig }: HeroSectionProps) {
  const locale = useLocale();
  const isRtl = locale === "ar";
  const [scrollProgress, setScrollProgress] = useState(0);

  const badgeRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);

  // Monitor scroll for 3D core interactive transitions
  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY;
      const viewportHeight = window.innerHeight;
      setScrollProgress(Math.min(1, scrolled / (viewportHeight || 1)));
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // GSAP cinematic entrance
  useEffect(() => {
    const tl = gsap.timeline({ delay: 0.3 });

    tl.fromTo(
      badgeRef.current,
      { opacity: 0, y: -20, scale: 0.9 },
      { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: "back.out(1.5)" }
    )
      .fromTo(
        titleRef.current,
        { opacity: 0, y: 40, skewX: -3 },
        { opacity: 1, y: 0, skewX: 0, duration: 0.9, ease: "power4.out" },
        "-=0.3"
      )
      .fromTo(
        subtitleRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" },
        "-=0.4"
      )
      .fromTo(
        ctaRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" },
        "-=0.3"
      )
      .fromTo(
        statsRef.current,
        { opacity: 0, y: 15 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" },
        "-=0.3"
      );

    return () => { tl.kill(); };
  }, []);

  const handleScrollTo = (id: string) => {
    const el = document.querySelector(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const heroSubtitle = isRtl ? settings.heroSubtitle?.ar : settings.heroSubtitle?.en;
  const stats = settings.statistics;

  const statItems = [
    { value: stats?.projects ?? "25+", label: isRtl ? "مشاريع مسلّمة" : "Projects Delivered" },
    { value: stats?.satisfaction ?? "98%", label: isRtl ? "رضا العملاء" : "Client Satisfaction" },
    { value: stats?.hours ?? "1000+", label: isRtl ? "ساعة تطوير" : "Dev Hours Logged" },
    { value: stats?.support ?? "24/7", label: isRtl ? "دعم فني" : "Technical Support" },
  ];

  return (
    <section
      id="hero"
      className="relative min-h-screen flex flex-col items-center justify-center pt-24 pb-16 overflow-hidden bg-transparent"
    >
      {/* Volumetric background lights */}
      <div className="absolute top-0 left-0 w-full h-full -z-10 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] ambient-light-cyan opacity-25 animate-glow-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] ambient-light-blue opacity-20" />
      </div>

      {/* Content grid */}
      <div className="max-w-7xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center">

        {/* Left: Text column */}
        <div className="lg:col-span-7 flex flex-col items-start gap-7 z-10">

          {/* Badge */}
          <div
            ref={badgeRef}
            className="flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-brand-blue-electric/25 bg-brand-blue-electric/5 text-brand-blue-glow text-xs font-bold uppercase tracking-widest font-syne"
            style={{ opacity: 0 }}
          >
            <Sparkles className="w-3.5 h-3.5 animate-pulse text-brand-blue-glow" />
            <span>Cairo — Global Reach — AI & Software</span>
          </div>

          {/* Hero Title — brand integrated directly into the headline */}
          <h1
            ref={titleRef}
            className="font-syne font-bold text-white leading-[1.05] tracking-tight"
            style={{ opacity: 0 }}
          >
            <span className="block text-4xl sm:text-5xl md:text-6xl lg:text-7xl uppercase tracking-tight">
              <span
                className="inline-block text-2xl sm:text-3xl md:text-4xl lg:text-5xl normal-case align-middle me-3 bg-clip-text text-transparent"
                style={{
                  backgroundImage: "linear-gradient(120deg, var(--color-brand-blue-glow), var(--color-brand-blue-electric) 60%, var(--color-brand-blue-glow))",
                  filter: "drop-shadow(0 0 16px rgba(95,168,255,0.35))",
                }}
              >
                DevSmartX
              </span>
              <Link
                href="/admin/login"
                aria-label="Admin"
                className="inline-flex items-center justify-center align-middle me-2 -mt-1 w-4 h-4 rounded-full text-white/10 hover:text-brand-cyan/60 transition-colors"
              >
                <Lock className="w-2.5 h-2.5" />
              </Link>
              {isRtl ? "نبني" : "WE BUILD"}
            </span>
            <span className="block text-4xl sm:text-5xl md:text-6xl lg:text-7xl uppercase tracking-tight">
              {isRtl ? "أنظمة أعمال" : "Intelligent"}
            </span>
            <span className="block text-4xl sm:text-5xl md:text-6xl lg:text-7xl uppercase tracking-tight">
              {isRtl ? "ذكية ومتكاملة." : "Business Systems."}
            </span>
          </h1>

          {/* Subtitle */}
          <p
            ref={subtitleRef}
            className="text-white/55 text-base md:text-lg max-w-xl leading-relaxed font-dm-sans"
            style={{ opacity: 0 }}
          >
            {heroSubtitle}
          </p>

          {/* CTA Buttons */}
          <div
            ref={ctaRef}
            className="flex flex-wrap items-center gap-4 w-full"
            style={{ opacity: 0 }}
          >
            <button
              id="hero-cta-start"
              onClick={() => handleScrollTo("#contact")}
              className="group px-7 py-3.5 rounded-full font-bold text-sm bg-brand-blue-electric text-white hover:bg-brand-blue-glow hover:text-brand-navy shadow-[0_0_25px_rgba(47, 111, 228,0.3)] hover:shadow-[0_0_40px_rgba(95, 168, 255,0.6)] transition-all duration-300 flex items-center gap-2 cursor-pointer"
            >
              <span>{isRtl ? "ابدأ مشروعك" : "Start Your Project"}</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1 rtl:rotate-180" />
            </button>

            <button
              id="hero-cta-explore"
              onClick={() => handleScrollTo("#solutions")}
              className="px-7 py-3.5 rounded-full font-bold text-sm border border-white/10 hover:border-brand-blue-electric/40 bg-white/[0.02] hover:bg-white/[0.04] text-white/75 hover:text-brand-blue-glow transition-all duration-300 cursor-pointer"
            >
              {isRtl ? "استكشف حلولنا" : "Explore Our Universe"}
            </button>
          </div>

          {/* Micro stats */}
          <div
            ref={statsRef}
            className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full pt-4 border-t border-white/5"
            style={{ opacity: 0 }}
          >
            {statItems.map((s, i) => (
              <div key={i} className="flex flex-col gap-0.5">
                <span className="font-syne font-bold text-xl md:text-2xl text-white tracking-tight">
                  {s.value}
                </span>
                <span className="font-dm-sans text-[10px] text-white/40 uppercase tracking-wider">
                  {s.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: 3D Viewport */}
        <div className="lg:col-span-5 w-full h-[340px] md:h-[440px] lg:h-[560px] flex items-center justify-center relative">
          {/* Neon ring frame */}
          <div className="absolute inset-4 rounded-full border border-brand-blue-electric/5 animate-spin-slow" />
          <div className="absolute inset-8 rounded-full border border-white/[0.03]" />

          {siteConfig.enableAICore ? (
            <div className="absolute inset-0">
              <AICoreWrapper scrollProgress={scrollProgress} />
            </div>
          ) : (
            <div className="w-64 h-64 rounded-full bg-gradient-to-tr from-brand-navy to-brand-blue-electric/20 animate-pulse border border-brand-blue-electric/20" />
          )}
        </div>
      </div>

      {/* Scroll cue */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/25 text-[10px] font-syne uppercase tracking-widest cursor-pointer"
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        onClick={() => handleScrollTo("#about")}
      >
        <span>{isRtl ? "مرر للأسفل" : "Scroll"}</span>
        <ChevronDown className="w-4 h-4 text-brand-blue-glow" />
      </motion.div>
    </section>
  );
}
