"use client";

import { useLocale, useTranslations } from "next-intl";
import { motion } from "framer-motion";
import {
  ShieldCheck, Zap, HeartHandshake, Award,
  Search, Lightbulb, PenTool, Code2, Rocket, BarChart2,
  Target, Eye, ArrowRight,
} from "lucide-react";

interface AboutSectionProps { settings: any; team: any[]; }

// ── How We Work — 6 steps ──────────────────────────────────────────────────
const HOW_WE_WORK = [
  {
    num: "01", icon: Search,
    en: "Discovery",       ar: "الاستكشاف",
    desc_en: "We deep-dive into your operations, market position, and objectives. No assumptions — only data.",
    desc_ar: "نغوص في عمليات عملك وموقعه السوقي وأهدافه. لا افتراضات — بيانات فقط.",
    color: "#2F6FE4",
  },
  {
    num: "02", icon: Lightbulb,
    en: "Strategy",        ar: "الاستراتيجية",
    desc_en: "We map the exact tech stack, architecture, and AI integration points that unlock your ROI.",
    desc_ar: "نرسم بالضبط التقنيات والبنية ونقاط تكامل الذكاء الاصطناعي التي تحقق عائدك على الاستثمار.",
    color: "#5FA8FF",
  },
  {
    num: "03", icon: PenTool,
    en: "Design",          ar: "التصميم",
    desc_en: "Pixel-perfect UI/UX engineered around real user behaviour — built to convert, not just impress.",
    desc_ar: "تصميم واجهات مثالي مبني حول سلوك المستخدم الحقيقي — للتحويل لا للإبهار فقط.",
    color: "#4fa3e0",
  },
  {
    num: "04", icon: Code2,
    en: "Engineering",     ar: "الهندسة",
    desc_en: "Sprint-based, test-driven development with daily progress visibility. Zero surprises at delivery.",
    desc_ar: "تطوير قائم على السبرينت بمتابعة يومية للتقدم. لا مفاجآت عند التسليم.",
    color: "#2F6FE4",
  },
  {
    num: "05", icon: Rocket,
    en: "Launch",          ar: "الإطلاق",
    desc_en: "Zero-downtime deployment, CI/CD automation, and end-to-end QA before a single user touches your product.",
    desc_ar: "نشر بدون توقف وأتمتة CI/CD وضمان جودة شامل قبل أن يلمس أي مستخدم منتجك.",
    color: "#5FA8FF",
  },
  {
    num: "06", icon: BarChart2,
    en: "Scale",           ar: "التوسع",
    desc_en: "Post-launch monitoring, AI retraining, and iterative growth cycles — your system gets smarter over time.",
    desc_ar: "مراقبة ما بعد الإطلاق وإعادة تدريب الذكاء الاصطناعي ودورات نمو تكرارية — نظامك يزداد ذكاءً مع الوقت.",
    color: "#4fa3e0",
  },
];

// ── Evolution Timeline ─────────────────────────────────────────────────────
const TIMELINE = [
  {
    year: "2022", month_en: "Founded",       month_ar: "التأسيس",
    en: "DevSmartX is born in Cairo",
    ar: "ولادة DevSmartX في القاهرة",
    desc_en: "Two engineers with a mission: build AI-first software for the Arab world.",
    desc_ar: "مهندسان برسالة: بناء برمجيات تقوم على الذكاء الاصطناعي للعالم العربي.",
    color: "#2F6FE4",
  },
  {
    year: "2022", month_en: "Q3",             month_ar: "الربع الثالث",
    en: "First enterprise client signed",
    ar: "توقيع أول عميل مؤسسي",
    desc_en: "Delivered a full ERP migration for a 500-seat manufacturing company in 90 days.",
    desc_ar: "تسليم ترحيل ERP كامل لشركة تصنيع ذات 500 مقعد في 90 يوماً.",
    color: "#5FA8FF",
  },
  {
    year: "2023", month_en: "Q1",             month_ar: "الربع الأول",
    en: "AI division launched",
    ar: "إطلاق قسم الذكاء الاصطناعي",
    desc_en: "Dedicated ML research team, custom model training, and LLM deployment practice established.",
    desc_ar: "تأسيس فريق بحث تعلم الآلة المخصص ونشر نماذج اللغة الكبيرة.",
    color: "#4fa3e0",
  },
  {
    year: "2023", month_en: "Q4",             month_ar: "الربع الرابع",
    en: "Regional expansion",
    ar: "التوسع الإقليمي",
    desc_en: "First projects in UAE and KSA. Team grows to 20+ engineers across 3 time zones.",
    desc_ar: "أولى المشاريع في الإمارات والسعودية. الفريق ينمو إلى 20+ مهندس عبر 3 مناطق زمنية.",
    color: "#2F6FE4",
  },
  {
    year: "2024", month_en: "Q2",             month_ar: "الربع الثاني",
    en: "25+ projects delivered",
    ar: "تسليم أكثر من 25 مشروعاً",
    desc_en: "Crossed the milestone of 25 enterprise-grade projects with 98% client satisfaction.",
    desc_ar: "تجاوزنا 25 مشروعاً بمستوى مؤسسي مع 98٪ رضا العملاء.",
    color: "#5FA8FF",
  },
  {
    year: "2025", month_en: "Now",            month_ar: "الآن",
    en: "Building the future",
    ar: "نبني المستقبل",
    desc_en: "Launching proprietary AI products, expanding into HealthTech, LegalTech, and GovTech verticals.",
    desc_ar: "إطلاق منتجات ذكاء اصطناعي خاصة والتوسع في قطاعات الصحة والقانون والحوكمة.",
    color: "#4fa3e0",
  },
];

const fadeUp = {
  hidden:  { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.19, 1, 0.22, 1] as const } },
};
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.09 } } };

export default function AboutSection({ settings, team }: AboutSectionProps) {
  const t      = useTranslations("About");
  const locale = useLocale();
  const isRtl  = locale === "ar";

  const stats = [
    { value: settings.statistics?.projects     ?? "25+",   label: isRtl ? "مشاريع مسلّمة"  : "Projects Delivered", icon: Award,        color: "#5FA8FF" },
    { value: settings.statistics?.satisfaction ?? "98%",   label: isRtl ? "رضا العملاء"    : "Client Satisfaction",icon: ShieldCheck,  color: "#2F6FE4" },
    { value: settings.statistics?.hours        ?? "1000+", label: isRtl ? "ساعة تطوير"     : "Dev Hours",          icon: Zap,          color: "#5FA8FF" },
    { value: settings.statistics?.support      ?? "24/7",  label: isRtl ? "دعم فني مستمر"  : "Tech Support",       icon: HeartHandshake,color:"#2F6FE4" },
  ];

  return (
    <section id="about" className="relative py-24 px-6 overflow-hidden bg-transparent">

      {/* ── 1. WHO WE ARE ───────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto flex flex-col gap-20">

        {/* Header */}
        <motion.div className="text-center max-w-3xl mx-auto flex flex-col items-center gap-5"
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.65 }}>
          <span className="text-base md:text-lg font-bold font-syne uppercase tracking-[0.28em] text-brand-cyan">
            {t("title")}
          </span>
          {/* Fixed: balanced headline size — not huge, not tiny */}
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-syne font-black text-white uppercase tracking-tight leading-[1.1]">
            {isRtl ? (
              <>نحن لا نصنع البرمجيات.<br />نحن <span style={{ color: "#2F6FE4" }}>نهندس التطور الرقمي.</span></>
            ) : (
              <>We Don't Create Software.<br />We <span style={{ color: "#2F6FE4" }}>Engineer Digital Evolution.</span></>
            )}
          </h2>
          <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
          {/* Readable subtitle */}
          <p className="text-white/55 text-base md:text-lg leading-relaxed font-dm-sans max-w-2xl">
            {isRtl
              ? "في DevSmartX نؤمن أن التكنولوجيا لا تحل المشكلات فحسب — بل تخلق فرص تشغيلية جديدة."
              : "At DevSmartX, technology doesn't just solve problems — it creates entirely new operational opportunities."}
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
          <h2 className="text-4xl md:text-5xl font-black font-syne text-white uppercase tracking-tight">
            {isRtl ? "منهجية ٦ خطوات" : "The 6-Step Method"}
          </h2>
          <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
          <p className="text-white/50 text-base max-w-xl font-dm-sans leading-relaxed">
            {isRtl
              ? "كل مشروع يمر بنفس المنهجية المثبتة — لا اختصارات، لا مفاجآت."
              : "Every project follows the same proven methodology — no shortcuts, no surprises."}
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
          <h2 className="text-4xl md:text-5xl font-black font-syne text-white uppercase tracking-tight">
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
                      <span className="font-syne font-black text-sm px-3 py-1 rounded-full"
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

      {/* ── 4. TEAM (if data exists) ────────────────────────────────────── */}
      {team && team.length > 0 && (
        <div className="max-w-7xl mx-auto mt-28 flex flex-col gap-12">
          <motion.div className="text-center flex flex-col items-center gap-3"
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <span className="text-base md:text-lg font-bold font-syne uppercase tracking-[0.28em] text-brand-cyan">
              {isRtl ? "فريقنا" : "The Team"}
            </span>
            <h3 className="font-syne font-black text-2xl md:text-3xl text-white uppercase tracking-tight">
              {isRtl ? "فريق الهندسة" : "Engineering Cadre"}
            </h3>
            <div className="w-12 h-[1.5px] bg-brand-blue-electric/40" />
          </motion.div>

          <motion.div className="grid grid-cols-2 md:grid-cols-4 gap-5"
            variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            {team.map((member, i) => (
              <motion.div key={member.id} variants={fadeUp}
                whileHover={{ y: -5, transition: { duration: 0.25 } }}
                className="glass-panel p-7 rounded-2xl flex flex-col items-center text-center gap-5 group">
                <div className="relative">
                  <div className="w-20 h-20 rounded-full border border-brand-blue-electric/20 bg-gradient-to-br from-brand-navy to-brand-blue-electric/20 flex items-center justify-center text-brand-blue-glow font-bold font-syne text-2xl shadow-[0_0_20px_rgba(47, 111, 228,0.1)] group-hover:shadow-[0_0_30px_rgba(95, 168, 255,0.25)] transition-all duration-300">
                    {(isRtl ? member.name_ar : member.name_en).charAt(0)}
                  </div>
                  <div className="absolute bottom-1 right-1 w-3.5 h-3.5 rounded-full bg-brand-blue-electric border-2 border-background-dark shadow-[0_0_8px_rgba(47, 111, 228,0.6)]" />
                </div>
                <div className="flex flex-col gap-1">
                  <h4 className="font-syne font-bold text-base text-white group-hover:text-brand-blue-glow transition-colors">
                    {isRtl ? member.name_ar : member.name_en}
                  </h4>
                  <span className="font-dm-sans text-[11px] text-white/45 uppercase tracking-wider">
                    {isRtl ? member.role_ar : member.role_en}
                  </span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      )}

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
          <h2 className="relative text-3xl md:text-5xl font-black font-syne text-white uppercase leading-tight">
            {isRtl
              ? <>جاهز لتحويل عملك؟</>
              : <>Ready to Transform <span style={{ color: "#2F6FE4" }}>Your Business?</span></>}
          </h2>
          <p className="relative text-white/50 text-base max-w-lg font-dm-sans leading-relaxed">
            {isRtl
              ? "دعنا نبني معك النظام الذكي الذي يحول طموحاتك إلى نتائج قابلة للقياس."
              : "Let's build the intelligent system that turns your ambitions into measurable outcomes."}
          </p>
          <a href={`/${locale}/contact`}
            className="relative flex items-center gap-2 px-8 py-3.5 rounded-full font-syne font-bold text-sm text-white transition-all duration-300"
            style={{ background: "#2F6FE4", boxShadow: "0 0 30px rgba(47, 111, 228,0.4)" }}
            onMouseEnter={e => (e.currentTarget.style.boxShadow = "0 0 50px rgba(95, 168, 255,0.6)")}
            onMouseLeave={e => (e.currentTarget.style.boxShadow = "0 0 30px rgba(47, 111, 228,0.4)")}>
            {isRtl ? "ابدأ مشروعك" : "Start a Project"}
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
