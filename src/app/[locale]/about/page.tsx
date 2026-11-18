"use client";

import { useState, useEffect } from "react";
import { useLocale } from "next-intl";
import { motion } from "framer-motion";
import { getTeam } from "@/lib/data-service";
import { useRealtimeCollection } from "@/lib/useRealtimeCollection";
import { Lightbulb, Shield, Handshake, Eye, TrendingUp, ExternalLink } from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.19, 1, 0.22, 1] as const } },
};
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } };

const MILESTONES = [
  { year: "2023", en: "A team of Computer Science graduates starts taking client work together — 20+ projects in the first year", ar: "فريق من خريجي علوم الحاسب يبدأ العمل معاً على مشاريع العملاء — أكثر من 20 مشروعاً في العام الأول" },
  { year: "2024", en: "DevSmartX is founded in Cairo — the work now ships under one name", ar: "تأسيس DevSmartX في القاهرة — ليحمل العمل اسماً واحداً" },
  { year: "2025", en: "Documented and accredited by Egypt's General Authority for Investment (GAFI)", ar: "التوثيق والاعتماد من الهيئة العامة للاستثمار في مصر" },
  { year: "2025", en: "Headquarters moves from Cairo to Beni Suef", ar: "انتقال المقر الرئيسي من القاهرة إلى بني سويف" },
  { year: "2025–26", en: "25+ systems in production — AI, mobile applications, websites and full ERP platforms", ar: "أكثر من 25 نظاماً في الخدمة — ذكاء اصطناعي وتطبيقات ومواقع وأنظمة ERP كاملة" },
];

const VALUES = [
  { icon: Lightbulb, en: "Innovation", ar: "الابتكار", desc_en: "We push boundaries and explore uncharted technological territory to deliver breakthroughs.", desc_ar: "ندفع الحدود ونستكشف المناطق التقنية غير المحارة لتحقيق اختراقات حقيقية." },
  { icon: Shield, en: "Quality", ar: "الجودة", desc_en: "Every line of code, every model, every system is built to the highest engineering standards.", desc_ar: "كل سطر كود، كل نموذج، كل نظام مبني وفق أعلى معايير الهندسة." },
  { icon: Handshake, en: "Trust", ar: "الثقة", desc_en: "We build long-term partnerships built on transparency, reliability, and shared success.", desc_ar: "نبني شراكات طويلة الأمد مبنية على الشفافية والموثوقية والنجاح المشترك." },
  { icon: Eye, en: "Transparency", ar: "الشفافية", desc_en: "Open communication and honest reporting at every stage of every engagement.", desc_ar: "تواصل مفتوح وتقارير صادقة في كل مرحلة من كل مشروع." },
  { icon: TrendingUp, en: "Growth", ar: "النمو", desc_en: "We are obsessed with measurable results — ROI, efficiency gains, and business scale.", desc_ar: "نحن مهووسون بالنتائج القابلة للقياس — العائد على الاستثمار، وتحسين الكفاءة، وتوسع الأعمال." },
];

export default function AboutPage() {
  const locale = useLocale();
  const isRtl = locale === "ar";
  const [initialTeam, setInitialTeam] = useState<any[]>([]);

  useEffect(() => {
    getTeam().then(setInitialTeam);
  }, []);

  const team = useRealtimeCollection("team", initialTeam);

  return (
    <main className="min-h-screen bg-transparent pt-28 pb-24 px-6 overflow-x-hidden">
      <div className="fixed inset-0 pointer-events-none -z-10">
        <div className="absolute top-1/4 right-0 w-[500px] h-[500px] rounded-full bg-brand-blue-electric/7 blur-[120px]" />
        <div className="absolute bottom-1/3 left-0 w-[400px] h-[400px] rounded-full bg-brand-cyan/5 blur-[100px]" />
      </div>

      <div className="max-w-7xl mx-auto flex flex-col gap-24">

        {/* Header */}
        <motion.div
          className="text-center flex flex-col items-center gap-5"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <span className="text-xs font-bold font-syne uppercase tracking-[0.25em] text-brand-cyan">
            {isRtl ? "من نحن" : "Who We Are"}
          </span>
          <h1 className="text-4xl md:text-6xl font-bold font-syne text-white uppercase tracking-tight leading-tight">
            {isRtl ? "قصة DevSmartX" : "The DevSmartX Story"}
          </h1>
          <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
        </motion.div>

        {/* Story + Timeline */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          {/* Story text */}
          <motion.div
            className="flex flex-col gap-6"
            initial={{ opacity: 0, x: isRtl ? 30 : -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <p className="text-white/70 text-lg leading-relaxed font-dm-sans">
              {isRtl
                ? "DevSmartX هي شركة متطورة في مجال الذكاء الاصطناعي وهندسة البرمجيات، مكرسة لبناء أنظمة رقمية ذكية تمكّن الشركات من التوسع والأتمتة والابتكار."
                : "DevSmartX is a next-generation AI and Software Engineering company dedicated to building intelligent digital ecosystems that empower businesses to scale, automate, and innovate."}
            </p>
            <p className="text-white/55 text-base leading-relaxed font-dm-sans">
              {isRtl
                ? "تأسست على يد فريق من المهندسين الطموحين ومتخصصي الذكاء الاصطناعي. نحن لا نطور مواقع إلكترونية أو تطبيقات فحسب — بل نصمم حلولاً تجارية متكاملة تحول العمليات التقليدية إلى أنظمة ذكية وآلية ومدفوعة بالبيانات."
                : "Founded by a team of ambitious engineers and AI specialists, we don't simply develop websites or applications — we design complete business solutions that transform traditional operations into intelligent, automated, and data-driven systems."}
            </p>
            <p className="text-white/55 text-base leading-relaxed font-dm-sans">
              {isRtl
                ? "يتعاون فريقنا من المهندسين وعلماء البيانات ومصممي المنتجات لتصميم أنظمة التشغيل للمستقبل. نردم الفجوة بين خوارزميات التعلم الآلي المعقدة والتوسع التجاري العملي."
                : "Our team of engineers, data scientists, and product designers collaborate to design operating systems of the future. We bridge the gap between complex machine learning algorithms and practical commercial scaling."}
            </p>

            {/* Vision & Mission */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
              <div className="glass-panel rounded-xl p-6 flex flex-col gap-3">
                <span className="text-xs font-bold font-syne uppercase tracking-widest text-brand-cyan">
                  {isRtl ? "رؤيتنا" : "Vision"}
                </span>
                <p className="text-white/65 text-sm leading-relaxed font-dm-sans">
                  {isRtl
                    ? "أن نصبح إحدى الشركات الرائدة في الذكاء الاصطناعي والتحول الرقمي في الشرق الأوسط وعالمياً."
                    : "To become one of the leading AI and Digital Transformation companies in the Middle East and globally."}
                </p>
              </div>
              <div className="glass-panel rounded-xl p-6 flex flex-col gap-3">
                <span className="text-xs font-bold font-syne uppercase tracking-widest text-brand-cyan">
                  {isRtl ? "مهمتنا" : "Mission"}
                </span>
                <p className="text-white/65 text-sm leading-relaxed font-dm-sans">
                  {isRtl
                    ? "مساعدة الشركات على أتمتة العمليات المتكررة وزيادة الربحية وتحسين القرارات باستخدام الذكاء الاصطناعي."
                    : "Help businesses automate operations, increase profitability, reduce costs, and improve decision-making using AI and scalable digital products."}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Timeline */}
          <motion.div
            className="flex flex-col gap-0"
            initial={{ opacity: 0, x: isRtl ? -30 : 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.1 }}
          >
            {MILESTONES.map((m, i) => (
              <div key={i} className="flex gap-6 group">
                {/* Timeline line */}
                <div className="flex flex-col items-center">
                  <div className="w-3 h-3 rounded-full bg-brand-cyan border-2 border-brand-cyan shadow-[0_0_12px_rgba(0,212,255,0.6)] shrink-0 mt-1.5 group-hover:shadow-[0_0_20px_rgba(0,212,255,0.9)] transition-all" />
                  {i < MILESTONES.length - 1 && (
                    <div className="w-px flex-1 bg-gradient-to-b from-brand-cyan/30 to-brand-cyan/5 my-1" />
                  )}
                </div>
                {/* Content */}
                <div className="pb-8 flex flex-col gap-1">
                  <span dir="ltr" className="font-mono text-xs text-brand-cyan font-bold">{m.year}</span>
                  <p className="text-white/70 text-sm leading-relaxed font-dm-sans group-hover:text-white/90 transition-colors">
                    {isRtl ? m.ar : m.en}
                  </p>
                </div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Team */}
        {team.length > 0 && (
          <div className="flex flex-col gap-12">
            <motion.div
              className="text-center flex flex-col items-center gap-4"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-xs font-bold font-syne uppercase tracking-[0.25em] text-brand-cyan">
                {isRtl ? "فريقنا" : "The Team"}
              </span>
              <h2 className="text-3xl md:text-4xl font-bold font-syne text-white uppercase">
                {isRtl ? "الأشخاص خلف العمل" : "The People Behind the Work"}
              </h2>
              <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
            </motion.div>

            <motion.div
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
              variants={stagger}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {team.map((member) => (
                <motion.div
                  key={member.id}
                  variants={fadeUp}
                  className="group glass-panel rounded-2xl p-6 flex flex-col items-center gap-4 text-center hover:border-brand-cyan/25 transition-all duration-300"
                  whileHover={{ y: -4 }}
                >
                  {member.photo ? (
                    <img
                      src={member.photo}
                      alt={isRtl ? member.name_ar : member.name_en}
                      className="w-20 h-20 rounded-full object-cover border-2 border-brand-cyan/20 group-hover:border-brand-cyan/60 transition-all"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-brand-cyan/10 border-2 border-brand-cyan/20 flex items-center justify-center text-brand-cyan font-syne font-bold text-2xl">
                      {(isRtl ? member.name_ar : member.name_en)?.[0]}
                    </div>
                  )}
                  <div>
                    <div className="font-syne font-bold text-white group-hover:text-brand-cyan transition-colors">
                      {isRtl ? member.name_ar : member.name_en}
                    </div>
                    <div className="text-white/45 text-sm font-dm-sans mt-1">
                      {isRtl ? member.role_ar : member.role_en}
                    </div>
                  </div>
                  {member.linkedin && (
                    <a
                      href={member.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-white/25 hover:text-brand-cyan transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </motion.div>
              ))}
            </motion.div>
          </div>
        )}

        {/* Values */}
        <div className="flex flex-col gap-12">
          <motion.div
            className="text-center flex flex-col items-center gap-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-xs font-bold font-syne uppercase tracking-[0.25em] text-brand-cyan">
              {isRtl ? "قيمنا" : "Our Values"}
            </span>
            <h2 className="text-3xl md:text-4xl font-bold font-syne text-white uppercase">
              {isRtl ? "ما يوجهنا" : "What Drives Us"}
            </h2>
            <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
          </motion.div>

          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4"
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {VALUES.map((v) => (
              <motion.div
                key={v.en}
                variants={fadeUp}
                className="group glass-panel rounded-xl p-6 flex flex-col gap-4 hover:border-brand-cyan/25 transition-all duration-300"
                whileHover={{ y: -4 }}
              >
                <div className="p-3 rounded-xl bg-brand-cyan/5 border border-brand-cyan/15 text-brand-cyan w-fit group-hover:bg-brand-cyan group-hover:text-brand-navy transition-all duration-300">
                  <v.icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-syne font-bold text-white text-base group-hover:text-brand-cyan transition-colors">
                    {isRtl ? v.ar : v.en}
                  </h3>
                  <p className="text-white/45 text-xs leading-relaxed font-dm-sans mt-2">
                    {isRtl ? v.desc_ar : v.desc_en}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </main>
  );
}
