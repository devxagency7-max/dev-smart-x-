"use client";

import { useRef, useEffect } from "react";
import { useLocale } from "next-intl";
import { motion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import BrandFrame from "@/components/BrandFrame";
import { onIntroDone } from "@/lib/intro";
import { scrollToSection } from "@/components/ScrollSmoother";
import { SITE, STATS } from "@/content/site";
import { ArrowRight, ChevronDown } from "lucide-react";

// The hero sells one thing: the name. Everything else is set below it, at a
// size that reads as support rather than as a competing headline.
//
// It is also the first frame of the film: the hex field behind it is the
// same canvas the acts are drawn on, and as the visitor scrolls the content
// lifts away so the field can start turning into the first figure.
export default function HeroSection() {
  const locale = useLocale();
  const isRtl = locale === "ar";

  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const brandRef = useRef<HTMLSpanElement>(null);
  const eyebrowRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLParagraphElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);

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

    // Scroll-out: the content rises, softens and fades over the hero's own
    // height while the field behind it starts its first morph.
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const out = gsap.to(contentRef.current, {
        yPercent: -14,
        scale: 0.96,
        autoAlpha: 0,
        filter: "blur(6px)",
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom 25%",
          scrub: 0.6,
        },
      });
      const cue = gsap.to(cueRef.current, {
        autoAlpha: 0,
        ease: "none",
        scrollTrigger: { trigger: sectionRef.current, start: "top top", end: "15% top", scrub: true },
      });
      return () => { out.kill(); cue.kill(); };
    });

    return () => { releaseIntro(); tl.kill(); mm.revert(); };
  }, []);

  const statItems = STATS.map((s) => ({ value: s.value, label: isRtl ? s.label.ar : s.label.en }));

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-screen flex flex-col items-center justify-center pt-28 pb-32 sm:pb-24 hero-shell overflow-hidden bg-transparent"
    >
      {/* The mark itself, breathing behind the type */}
      <BrandFrame />

      {/* Volumetric background lights */}
      <div className="absolute top-0 left-0 w-full h-full -z-10 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] ambient-light-cyan opacity-25 animate-glow-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] ambient-light-blue opacity-20" />
      </div>

      <div ref={contentRef} className="hero-content relative z-10 max-w-5xl mx-auto px-6 w-full flex flex-col items-center text-center gap-7">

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
          {isRtl ? SITE.heroSubtitle.ar : SITE.heroSubtitle.en}
        </p>

        {/* CTA Buttons */}
        <div
          ref={ctaRef}
          className="flex flex-wrap items-center justify-center gap-4"
          style={{ opacity: 0 }}
        >
          <button
            id="hero-cta-start"
            onClick={() => scrollToSection("contact")}
            className="group px-7 py-3.5 rounded-full font-bold text-sm bg-brand-blue-electric text-white hover:bg-brand-blue-glow hover:text-brand-navy shadow-[0_0_25px_rgba(47,111,228,0.3)] hover:shadow-[0_0_40px_rgba(95,168,255,0.6)] transition-all duration-300 flex items-center gap-2 cursor-pointer"
          >
            <span>{isRtl ? "ابدأ مشروعك" : "Start Your Project"}</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1 rtl:rotate-180" />
          </button>

          <button
            id="hero-cta-explore"
            onClick={() => scrollToSection("projects")}
            className="px-7 py-3.5 rounded-full font-bold text-sm border border-white/10 hover:border-brand-blue-electric/40 bg-white/[0.03] backdrop-blur-md hover:bg-white/[0.05] text-white/75 hover:text-brand-blue-glow transition-all duration-300 cursor-pointer"
          >
            {isRtl ? "شوف شغلنا" : "See Our Work"}
          </button>
        </div>

        {/* Micro stats */}
        <div
          ref={statsRef}
          className="hero-stats grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-6 w-full max-w-3xl pt-7 border-t border-white/5"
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

      {/* Scroll cue */}
      <div ref={cueRef} className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10">
      <motion.div
        className="flex flex-col items-center gap-2 text-white/25 text-[10px] font-syne uppercase tracking-widest cursor-pointer"
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        onClick={() => scrollToSection("journey")}
      >
        <span>{isRtl ? "مرر للأسفل" : "Scroll"}</span>
        <ChevronDown className="w-4 h-4 text-brand-blue-glow" />
      </motion.div>
      </div>
    </section>
  );
}
