"use client";

import { useLocale, useTranslations } from "next-intl";
import { motion } from "framer-motion";
import {
  Briefcase, Database, Layers, CalendarClock,
  Search, Lightbulb, PenTool, Code2, Rocket, BarChart2,
  Target, Eye, ArrowRight,
} from "lucide-react";
import { STATS } from "@/content/site";
import { scrollToSection } from "@/components/ScrollSmoother";

const STAT_STYLE = [
  { icon: Briefcase, color: "#5FA8FF" },
  { icon: Database, color: "#2F6FE4" },
  { icon: Layers, color: "#5FA8FF" },
  { icon: CalendarClock, color: "#2F6FE4" },
];

// ── How We Work — 6 steps ──────────────────────────────────────────────────
const HOW_WE_WORK = [
  {
    num: "01", icon: Search,
    en: "Discovery",       ar: "نفهم شغلك",
    desc_en: "We sit with you and the people who will use the system, and learn how the work really flows today.",
    desc_ar: "بنقعد معاك ومع الناس اللي هتستخدم النظام، ونفهم الشغل ماشي إزاي فعلاً النهارده.",
    color: "#2F6FE4",
  },
  {
    num: "02", icon: Lightbulb,
    en: "Plan",            ar: "نخطط",
    desc_en: "A clear scope, timeline and price — what gets built first, and what each stage delivers.",
    desc_ar: "نطاق وجدول زمني وسعر واضحين — إيه اللي هيتبني الأول، وكل مرحلة هتسلّم إيه.",
    color: "#5FA8FF",
  },
  {
    num: "03", icon: PenTool,
    en: "Design",          ar: "نصمم",
    desc_en: "Screens you can click through before any code is written, in Arabic and English.",
    desc_ar: "شاشات تقدر تجربها وتتنقل فيها قبل أي كود، بالعربي والإنجليزي.",
    color: "#4fa3e0",
  },
  {
    num: "04", icon: Code2,
    en: "Build",           ar: "نبني",
    desc_en: "Built in short stages with a working version to try at each one — you always know where things stand.",
    desc_ar: "بنبني على مراحل قصيرة، وفي كل مرحلة نسخة شغالة تجربها — دايماً عارف إحنا فين.",
    color: "#2F6FE4",
  },
  {
    num: "05", icon: Rocket,
    en: "Launch",          ar: "نطلق",
    desc_en: "Tested end to end, deployed, and published to the App Store and Google Play when there is an app.",
    desc_ar: "اختبار كامل، وتشغيل على السيرفر، ورفع على App Store وGoogle Play لو فيه تطبيق.",
    color: "#5FA8FF",
  },
  {
    num: "06", icon: BarChart2,
    en: "Support",         ar: "نكمّل معاك",
    desc_en: "Monitoring, fixes and new features after launch — the system keeps up as your business grows.",
    desc_ar: "مراقبة وإصلاحات ومميزات جديدة بعد الإطلاق — النظام بيكبر مع شغلك.",
    color: "#4fa3e0",
  },
];

// ── Evolution Timeline ─────────────────────────────────────────────────────
// The real record, replacing the placeholder history this section shipped
// with. Five beats: the team, the name, the registration, the move, today.
const TIMELINE = [
  {
    year: "2023", month_en: "The team", month_ar: "البداية",
    en: "A team before a company",
    ar: "فريق قبل أن نكون شركة",
    desc_en: "Computer Science graduates who started taking on real client work together — the first projects shipped before the company had a name.",
    desc_ar: "خريجو علوم الحاسب بدأوا العمل معاً على مشاريع عملاء حقيقية — وأول المشاريع اتسلّمت قبل ما يكون للشركة اسم.",
    color: "#2F6FE4",
  },
  {
    year: "2024", month_en: "Incorporated", month_ar: "التأسيس",
    en: "The team takes a name",
    ar: "الفريق يحمل اسماً",
    desc_en: "DevSmartX is founded in Cairo. Everything shipped from this point forward carries the name.",
    desc_ar: "تأسيس DevSmartX في القاهرة. وكل ما سُلّم منذ تلك اللحظة يحمل الاسم.",
    color: "#5FA8FF",
  },
  {
    year: "2025", month_en: "Accredited", month_ar: "التوثيق",
    en: "On the official record",
    ar: "التوثيق الرسمي",
    desc_en: "Documented and accredited by Egypt's General Authority for Investment (GAFI).",
    desc_ar: "توثيق واعتماد من الهيئة العامة للاستثمار في مصر.",
    color: "#4fa3e0",
  },
  {
    year: "2025", month_en: "Headquarters", month_ar: "المقر",
    en: "From Cairo to Beni Suef",
    ar: "من القاهرة إلى بني سويف",
    desc_en: "The headquarters moves out of Cairo and settles in Beni Suef.",
    desc_ar: "انتقال المقر الرئيسي من القاهرة إلى بني سويف.",
    color: "#2F6FE4",
  },
  {
    year: "2025–26", month_en: "To date", month_ar: "حتى الآن",
    en: "25+ projects delivered",
    ar: "أكثر من 25 مشروعاً مُسلَّماً",
    desc_en: "Online stores, apps on both stores, case-management systems and AI automation — for clients in energy, retail, HR, construction, housing and the non-profit sector.",
    desc_ar: "متاجر إلكترونية، وتطبيقات على المتجرين، وأنظمة إدارة حالات، وأتمتة بالذكاء الاصطناعي — لعملاء في الطاقة والتجارة والموارد البشرية والمقاولات والسكن والعمل الأهلي.",
    color: "#5FA8FF",
  },
];

const fadeUp = {
  hidden:  { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.19, 1, 0.22, 1] as const } },
};
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.09 } } };

export default function AboutSection() {
  const t      = useTranslations("About");
  const locale = useLocale();
  const isRtl  = locale === "ar";

  const stats = STATS.map((s, i) => ({
    value: s.value,
    label: isRtl ? s.label.ar : s.label.en,
    icon: STAT_STYLE[i % STAT_STYLE.length].icon,
    color: STAT_STYLE[i % STAT_STYLE.length].color,
  }));

  return (
    <section id="about" className="relative py-28 px-6 overflow-hidden bg-transparent">

      {/* ── 1. WHO WE ARE ───────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto flex flex-col gap-20">

        {/* Header */}
        <motion.div className="text-center max-w-3xl mx-auto flex flex-col items-center gap-5"
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.65 }}>
          <span className="text-base md:text-lg font-bold font-syne uppercase tracking-[0.28em] text-brand-cyan">
            {t("title")}
          </span>
          {/* Fixed: balanced headline size — not huge, not tiny */}
          <h2 className="section-title">
            {isRtl ? (
              <>بنبني الأنظمة<br /><span style={{ color: "#2F6FE4" }}>اللي شغلك ماشي عليها.</span></>
            ) : (
              <>We Build the Systems<br /><span style={{ color: "#2F6FE4" }}>Your Business Runs On.</span></>
            )}
          </h2>
          <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
          {/* Readable subtitle */}
          <p className="text-white/55 text-base md:text-lg leading-relaxed font-dm-sans max-w-2xl">
            {isRtl
              ? "من متجر إلكتروني لبراند مصري لحد أنظمة السلامة في محطات الغاز — برمجيات شغّالة فعلاً، مش عروض تقديمية."
              : "From an online store for an Egyptian brand to safety systems at gas sites — software that is running in production, not sitting in slides."}
          </p>
        </motion.div>

        {/* Story + Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Narrative — bigger, readable text */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            <p className="text-white/70 text-base md:text-[17px] leading-[1.9] font-dm-sans">{t("desc1")}</p>
            <p className="text-white/60 text-base md:text-[17px] leading-[1.9] font-dm-sans">{t("desc2")}</p>
            {/* Vision / Mission inline */}
            <div className="flex flex-col gap-4 pt-2">
              {[
                { title: t("visionTitle"), desc: t("visionDesc"),   icon: Eye,    color: "#2F6FE4" },
                { title: t("missionKey"),  desc: t("missionDesc"),  icon: Target, color: "#5FA8FF" },
              ].map((p, i) => (
                <div key={i} className="flex gap-4 p-5 rounded-xl group"
                     style={{ background: "rgba(11,31,58,0.5)", border: "1px solid rgba(47, 111, 228,0.1)" }}>
                  <div className="p-2.5 rounded-lg flex-shrink-0 h-fit"
                       style={{ background: p.color + "18", border: `1px solid ${p.color}30` }}>
                    <p.icon className="w-4 h-4" style={{ color: p.color }} />
                  </div>
                  <div>
                    <h4 className="font-syne font-bold text-sm text-white uppercase tracking-wide mb-1.5">{p.title}</h4>
                    <p className="text-white/50 text-sm leading-relaxed font-dm-sans">{p.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Stats 2×2 */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            {stats.map((s, i) => {
              const Icon = s.icon;
              return (
                <motion.div key={i}
                  initial={{ opacity: 0, scale: 0.94 }} whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }} transition={{ duration: 0.45, delay: i * 0.08 }}
                  className="glass-panel p-6 rounded-2xl flex flex-col gap-4 group relative overflow-hidden">
                  <div className="p-2.5 rounded-xl w-fit" style={{ background: s.color + "15", border: `1px solid ${s.color}25` }}>
                    <Icon className="w-5 h-5" style={{ color: s.color }} />
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-syne font-black text-3xl md:text-4xl text-white tracking-tight">{s.value}</span>
                    <span className="font-dm-sans text-[11px] text-white/45 uppercase tracking-widest">{s.label}</span>
                  </div>
                  {/* Hover glow */}
                  <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                       style={{ background: `radial-gradient(ellipse at 50% 0%, ${s.color}10 0%, transparent 70%)` }} />
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── 2. HOW WE WORK ──────────────────────────────────────────────── */}
      <div id="process" className="max-w-7xl mx-auto mt-28 flex flex-col gap-14">
        <motion.div className="text-center flex flex-col items-center gap-4"
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
          <span className="text-base md:text-lg font-bold font-syne uppercase tracking-[0.28em] text-brand-cyan">
            {isRtl ? "كيف نعمل" : "How We Work"}
          </span>
          <h2 className="section-title">
            {isRtl ? "٦ خطوات واضحة" : "Six Clear Steps"}
          </h2>
          <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
          <p className="text-white/50 text-base max-w-xl font-dm-sans leading-relaxed">
            {isRtl
              ? "كل مشروع بيمشي بنفس الطريقة — علشان تبقى عارف كل خطوة قبل ما تحصل."
              : "Every project runs the same way — so you know each step before it happens."}
          </p>
        </motion.div>

        {/* Steps grid 3+3 */}
        <motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-60px" }}>
          {HOW_WE_WORK.map(step => {
            const Icon = step.icon;
            return (
              <motion.div key={step.num} variants={fadeUp}
                className="relative group flex flex-col gap-5 p-7 rounded-2xl cursor-default overflow-hidden transition-all duration-300"
                style={{ background: "rgba(11,31,58,0.45)", border: "1px solid rgba(255,255,255,0.06)" }}
                whileHover={{ borderColor: step.color + "40", y: -4, transition: { duration: 0.25 } }}>

                {/* Big number watermark */}
                <span className="absolute top-3 right-5 font-syne font-black text-7xl select-none pointer-events-none"
                      style={{ color: step.color + "0c", lineHeight: 1 }}>
                  {step.num}
                </span>

                {/* Icon */}
                <div className="p-3 rounded-xl w-fit transition-all duration-300 group-hover:scale-110"
                     style={{ background: step.color + "18", border: `1px solid ${step.color}30` }}>
                  <Icon className="w-6 h-6" style={{ color: step.color }} />
                </div>

                {/* Step number pill */}
                <div className="flex items-center gap-2.5">
                  <span className="font-syne font-black text-[10px] tracking-[0.2em] px-2.5 py-1 rounded-full"
                        style={{ color: step.color, background: step.color + "15", border: `1px solid ${step.color}25` }}>
                    {step.num}
                  </span>
                  <span className="w-8 h-[1px]" style={{ background: step.color + "40" }} />
                </div>

                <div className="flex flex-col gap-2">
                  <h3 className="font-syne font-black text-lg text-white uppercase tracking-wide">
                    {isRtl ? step.ar : step.en}
                  </h3>
                  <p className="text-white/55 text-sm leading-relaxed font-dm-sans">
                    {isRtl ? step.desc_ar : step.desc_en}
                  </p>
                </div>

                {/* Bottom connector arrow (except last) */}
                <div className="absolute bottom-0 inset-x-0 h-[2px] scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left rounded-full"
                     style={{ background: `linear-gradient(90deg, ${step.color}, transparent)` }} />
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {/* ── 3. EVOLUTION TIMELINE ───────────────────────────────────────── */}
      <div className="max-w-5xl mx-auto mt-28 flex flex-col gap-14">
        <motion.div className="text-center flex flex-col items-center gap-4"
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
          <span className="text-base md:text-lg font-bold font-syne uppercase tracking-[0.28em] text-brand-cyan">
            {isRtl ? "مسيرتنا" : "Our Journey"}
          </span>
          <h2 className="section-title">
            {isRtl ? "خطوات التطور" : "Evolution Timeline"}
          </h2>
          <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
        </motion.div>

        {/* Timeline */}
        <div className="relative flex flex-col gap-0">
          {/* Vertical spine */}
          <div className="absolute left-[7px] md:left-1/2 top-0 bottom-0 w-[1px] -translate-x-0 md:-translate-x-px"
               style={{ background: "linear-gradient(180deg, transparent, rgba(47, 111, 228,0.3) 10%, rgba(47, 111, 228,0.3) 90%, transparent)" }} />

          {TIMELINE.map((ev, i) => {
            const isLeft = i % 2 === 0;
            return (
              <motion.div key={i}
                className={`relative flex items-start gap-6 md:gap-0 pb-10 ${isLeft ? "md:flex-row" : "md:flex-row-reverse"}`}
                initial={{ opacity: 0, x: isLeft ? -30 : 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.55, ease: [0.19, 1, 0.22, 1] }}>

                {/* Mobile indent spacer */}
                <div className="w-14 flex-shrink-0 md:hidden" />

                {/* Timeline dot */}
                <div className="absolute left-0 md:left-1/2 top-1 md:-translate-x-1/2 flex-shrink-0 z-10">
                  <div className="w-[15px] h-[15px] rounded-full border-2 border-background-dark ring-2"
                       style={{ background: ev.color, boxShadow: `0 0 14px ${ev.color}88, 0 0 0 3px ${ev.color}33` }} />
                </div>

                {/* Card — alternate sides on desktop */}
                <div className={`flex-1 md:px-10 ${isLeft ? "md:pr-14 md:pl-0 md:text-right" : "md:pl-14 md:pr-0"}`}>
                  <div className="inline-flex flex-col gap-3 p-6 rounded-2xl text-left max-w-sm"
                       style={{ background: "rgba(11,31,58,0.55)", border: `1px solid ${ev.color}25`, boxShadow: `0 4px 24px rgba(0,0,0,0.3)` }}>
                    {/* Year tag */}
                    <div className="flex items-center gap-2">
                      <span dir="ltr" className="font-syne font-black text-sm px-3 py-1 rounded-full"
                            style={{ color: ev.color, background: ev.color + "18", border: `1px solid ${ev.color}30` }}>
                        {ev.year}
                      </span>
                      <span className="text-white/30 text-[11px] font-dm-sans">
                        {isRtl ? ev.month_ar : ev.month_en}
                      </span>
                    </div>
                    <h3 className="font-syne font-black text-base text-white">
                      {isRtl ? ev.ar : ev.en}
                    </h3>
                    <p className="text-white/50 text-sm leading-relaxed font-dm-sans">
                      {isRtl ? ev.desc_ar : ev.desc_en}
                    </p>
                  </div>
                </div>

                {/* Empty half on desktop */}
                <div className="hidden md:block flex-1" />
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* ── CTA ─────────────────────────────────────────────────────────── */}
      <div className="max-w-4xl mx-auto mt-24 px-0">
        <motion.div
          className="relative rounded-2xl overflow-hidden border border-brand-cyan/15 p-10 md:p-14 text-center flex flex-col items-center gap-5"
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}>
          <div className="absolute inset-0 bg-gradient-to-br from-brand-blue-primary/20 to-brand-navy/60 pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] rounded-full bg-brand-cyan/8 blur-[80px] pointer-events-none" />
          <span className="relative text-base md:text-lg font-bold font-syne uppercase tracking-[0.28em] text-brand-cyan">
            {isRtl ? "تعاون معنا" : "Work With Us"}
          </span>
          <h2 className="section-title relative">
            {isRtl
              ? <>جاهز لتحويل عملك؟</>
              : <>Ready to Transform <span style={{ color: "#2F6FE4" }}>Your Business?</span></>}
          </h2>
          <p className="relative text-white/50 text-base max-w-lg font-dm-sans leading-relaxed">
            {isRtl
              ? "احكيلنا عن شغلك، وإحنا نقولك نقدر نبنيلك إيه — والرد في نفس اليوم."
              : "Tell us about your business and we'll tell you what we can build for it — we reply the same day."}
          </p>
          <button type="button" onClick={() => scrollToSection("contact")}
            className="relative flex items-center gap-2 px-8 py-3.5 rounded-full font-syne font-bold text-sm text-white transition-all duration-300 cursor-pointer"
            style={{ background: "#2F6FE4", boxShadow: "0 0 30px rgba(47, 111, 228,0.4)" }}
            onMouseEnter={e => (e.currentTarget.style.boxShadow = "0 0 50px rgba(95, 168, 255,0.6)")}
            onMouseLeave={e => (e.currentTarget.style.boxShadow = "0 0 30px rgba(47, 111, 228,0.4)")}>
            {isRtl ? "ابدأ مشروعك" : "Start a Project"}
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        </motion.div>
      </div>
    </section>
  );
}
