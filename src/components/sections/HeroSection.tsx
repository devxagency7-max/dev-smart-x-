"use client";

import { useRef, useEffect } from "react";
import { useLocale } from "next-intl";
import { motion } from "framer-motion";
import { gsap } from "gsap";
import BrandFrame from "@/components/BrandFrame";
import { onIntroDone } from "@/lib/intro";
import Link from "next/link";
import { ArrowRight, ChevronDown, Lock } from "lucide-react";

interface HeroSectionProps {
  settings: any;
  siteConfig: any;
}

// The hero sells one thing: the name. Everything else is set below it, at a
// size that reads as support rather than as a competing headline — the old
// layout tucked the wordmark inside the sentence at a smaller size than the
// sentence itself, which inverted the whole hierarchy.
export default function HeroSection({ settings, siteConfig }: HeroSectionProps) {
  const locale = useLocale();
  const isRtl = locale === "ar";

  const brandRef = useRef<HTMLSpanElement>(null);
  const eyebrowRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLParagraphElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);

  // Cinematic entrance: the name lands first, the claim follows it. Built
  // paused and started by the intro curtain — otherwise it would play out
  // behind the overlay and the visitor would arrive at a hero already landed.
  useEffect(() => {
    const tl = gsap.timeline({ paused: true, delay: 0.2 });

    tl.fromTo(
      eyebrowRef.current,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }
    )
      .fromTo(
        brandRef.current,
        { opacity: 0, y: 50, scale: 0.94, filter: "blur(14px)" },
        { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 1.1, ease: "power4.out" },
        "-=0.3"
      )
      .fromTo(
        lineRef.current,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.75, ease: "power3.out" },
        "-=0.55"
      )
      .fromTo(
        subtitleRef.current,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.65, ease: "power3.out" },
        "-=0.45"
      )
      .fromTo(
        ctaRef.current,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" },
        "-=0.35"
      )
      .fromTo(
        statsRef.current,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" },
        "-=0.35"
      );

    const releaseIntro = onIntroDone(() => tl.play());

    return () => { releaseIntro(); tl.kill(); };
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
      className="relative min-h-screen flex flex-col items-center justify-center pt-28 pb-32 sm:pb-24 overflow-hidden bg-transparent"
    >
      {/* The mark itself, breathing behind the type */}
      {siteConfig.enableAICore !== false && <BrandFrame />}

      {/* Volumetric background lights */}
      <div className="absolute top-0 left-0 w-full h-full -z-10 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] ambient-light-cyan opacity-25 animate-glow-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] ambient-light-blue opacity-20" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-6 w-full flex flex-col items-center text-center gap-7">

        {/* Eyebrow */}
        <div
          ref={eyebrowRef}
          className="flex items-center gap-3 text-[10px] sm:text-[11px] font-syne uppercase tracking-[0.34em] text-white/40"
          style={{ opacity: 0 }}
        >
          <span className="hero-eyebrow-rule" />
          <span>{isRtl ? "بيت برمجيات" : "Software House"}</span>
          <span className="hero-eyebrow-rule" />
        </div>

        {/* The name — the single largest thing on the page */}
        <h1 className="hero-brand font-syne font-black leading-[0.9] tracking-tight m-0">
          <span ref={brandRef} className="brand-wordmark inline-block" style={{ opacity: 0 }}>
            DevSmartX
          </span>
        </h1>

        {/* The claim — supporting line, set well below the name */}
        <p
          ref={lineRef}
          className="hero-claim font-syne font-semibold text-white/85 uppercase tracking-[0.12em] leading-snug max-w-3xl m-0"
          style={{ opacity: 0 }}
        >
          {isRtl ? "نبني أنظمة أعمال ذكية ومتكاملة." : "We build intelligent business systems."}
        </p>

        {/* Subtitle */}
        <p
          ref={subtitleRef}
          className="text-white/50 text-sm md:text-base max-w-xl leading-relaxed font-dm-sans m-0"
          style={{ opacity: 0 }}
        >
          {heroSubtitle}
        </p>

        {/* CTA Buttons */}
        <div
          ref={ctaRef}
          className="flex flex-wrap items-center justify-center gap-4"
          style={{ opacity: 0 }}
        >
          <button
            id="hero-cta-start"
            onClick={() => handleScrollTo("#contact")}
            className="group px-7 py-3.5 rounded-full font-bold text-sm bg-brand-blue-electric text-white hover:bg-brand-blue-glow hover:text-brand-navy shadow-[0_0_25px_rgba(47,111,228,0.3)] hover:shadow-[0_0_40px_rgba(95,168,255,0.6)] transition-all duration-300 flex items-center gap-2 cursor-pointer"
          >
            <span>{isRtl ? "ابدأ مشروعك" : "Start Your Project"}</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1 rtl:rotate-180" />
          </button>

          <button
            id="hero-cta-explore"
            onClick={() => handleScrollTo("#journey")}
            className="px-7 py-3.5 rounded-full font-bold text-sm border border-white/10 hover:border-brand-blue-electric/40 bg-white/[0.02] hover:bg-white/[0.04] text-white/75 hover:text-brand-blue-glow transition-all duration-300 cursor-pointer"
          >
            {isRtl ? "شوف إزاي بنشتغل" : "See How We Work"}
          </button>
        </div>

        {/* Micro stats */}
        <div
          ref={statsRef}
          className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-6 w-full max-w-3xl pt-7 border-t border-white/5"
          style={{ opacity: 0 }}
        >
          {statItems.map((s, i) => (
            <div key={i} className="flex flex-col items-center gap-0.5">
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

      {/* Admin entrance — outside the heading, where it belongs */}
      <Link
        href="/admin/login"
        aria-label="Admin"
        className="absolute bottom-6 end-6 z-10 inline-flex items-center justify-center w-6 h-6 rounded-full text-white/10 hover:text-brand-cyan/60 transition-colors"
      >
        <Lock className="w-3 h-3" />
      </Link>

      {/* Scroll cue */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 text-white/25 text-[10px] font-syne uppercase tracking-widest cursor-pointer"
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        onClick={() => handleScrollTo("#journey")}
      >
        <span>{isRtl ? "مرر للأسفل" : "Scroll"}</span>
        <ChevronDown className="w-4 h-4 text-brand-blue-glow" />
      </motion.div>
    </section>
  );
}
