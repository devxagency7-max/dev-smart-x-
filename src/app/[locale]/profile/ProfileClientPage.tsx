"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { motion } from "framer-motion";
import {
  Download, MapPin, Mail, Phone, Calendar, Users,
  Cpu, Globe, ArrowRight, CheckCircle, Award
} from "lucide-react";
import { useRealtimeDoc } from "@/lib/useRealtimeCollection";

const AI_CAPABILITIES = [
  { en: "LLMs & Retrieval-Augmented Generation (RAG)", ar: "نماذج اللغة الكبيرة وتوليد المعلومات المعززة بالاسترداد" },
  { en: "Computer Vision & Object Detection", ar: "الرؤية الحاسوبية وكشف الكائنات" },
  { en: "Natural Language Processing (NLP)", ar: "معالجة اللغة الطبيعية" },
  { en: "Deep Learning & Neural Networks", ar: "التعلم العميق والشبكات العصبية" },
  { en: "OCR & Document Intelligence", ar: "التعرف الضوئي على الحروف وذكاء المستندات" },
  { en: "AI Chatbots & Autonomous Agents", ar: "روبوتات الدردشة الذكية والوكلاء المستقلون" },
  { en: "AI Automation Agents", ar: "وكلاء أتمتة الذكاء الاصطناعي" },
  { en: "Fine-Tuned AI Pipelines", ar: "خطوط معالجة ذكاء اصطناعي مضبوطة" },
];

const KEY_FACTS = [
  { icon: Calendar, label_en: "Founded", label_ar: "تأسست", value_en: "2024", value_ar: "2024" },
  { icon: MapPin, label_en: "Location", label_ar: "الموقع", value_en: "Cairo & Beni Suef, Egypt", value_ar: "القاهرة وبني سويف، مصر" },
  { icon: Users, label_en: "Team", label_ar: "الفريق", value_en: "AI Engineers & Architects", value_ar: "مهندسو ومعماريو الذكاء الاصطناعي" },
  { icon: Globe, label_en: "Reach", label_ar: "النطاق", value_en: "5+ Countries Served", value_ar: "خدمة أكثر من 5 دول" },
  { icon: Cpu, label_en: "Specialization", label_ar: "التخصص", value_en: "Enterprise AI & Software", value_ar: "الذكاء الاصطناعي والبرمجيات المؤسسية" },
  { icon: Award, label_en: "Projects", label_ar: "المشاريع", value_en: "25+ Delivered", value_ar: "تسليم أكثر من 25 مشروع" },
];

const TECH_STACKS = [
  { group_en: "Frontend", group_ar: "الواجهة الأمامية", items: ["React", "Next.js", "TypeScript", "Tailwind CSS"] },
  { group_en: "Backend", group_ar: "الواجهة الخلفية", items: ["ASP.NET Core", "Laravel", "Node.js", "FastAPI"] },
  { group_en: "AI / ML", group_ar: "ذكاء اصطناعي", items: ["Python", "TensorFlow", "PyTorch", "OpenAI APIs", "LangChain"] },
  { group_en: "Infrastructure", group_ar: "البنية التحتية", items: ["PostgreSQL", "MongoDB", "Azure", "AWS", "Docker", "Firebase"] },
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.19, 1, 0.22, 1] as const } },
};
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.08 } } };

export default function ProfileClientPage({ settings: initialSettings }: { settings: any }) {
  const settings = useRealtimeDoc("settings", "global", initialSettings);
  const locale = useLocale();
  const isRtl = locale === "ar";
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    setDownloading(true);
    await new Promise((r) => setTimeout(r, 1200));
    const link = document.createElement("a");
    link.href = settings.companyProfilePdfUrl || settings.profilePdfUrl || "/devsmartx-profile.pdf";
    link.download = "DevSmartX-Company-Profile.pdf";
    link.click();
    setDownloading(false);
  };

  return (
    <main className="min-h-screen bg-transparent pt-28 pb-24 px-6 overflow-x-hidden">
      <div className="fixed inset-0 pointer-events-none -z-10">
        <div className="absolute top-1/4 left-1/3 w-[600px] h-[600px] rounded-full bg-brand-blue-electric/7 blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-brand-cyan/5 blur-[120px]" />
      </div>

      <div className="max-w-7xl mx-auto flex flex-col gap-20">

        {/* Hero */}
        <motion.div
          className="text-center flex flex-col items-center gap-6"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <span className="text-xs font-bold font-syne uppercase tracking-[0.25em] text-brand-cyan">
            {isRtl ? "ملف الشركة" : "Company Profile"}
          </span>
          <h1 className="text-4xl md:text-6xl font-bold font-syne text-white uppercase tracking-tight leading-tight">
            {isRtl ? "DevSmartX في لمحة" : "DevSmartX at a Glance"}
          </h1>
          <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
          <p className="text-white/50 text-lg max-w-2xl leading-relaxed font-dm-sans">
            {isRtl
              ? "قم بتنزيل ملف الشركة الشامل لاستكشاف قدراتنا التقنية الكاملة ودراسات الحالة المؤسسية."
              : "Download our comprehensive company profile to explore our complete technological capabilities, enterprise case studies, and engineering framework."}
          </p>

          {/* Download CTA */}
          <motion.button
            onClick={handleDownload}
            disabled={downloading}
            className="flex items-center gap-3 px-8 py-4 rounded-full bg-brand-blue-electric text-white font-bold font-syne text-sm shadow-[0_0_30px_rgba(47, 111, 228,0.4)] hover:shadow-[0_0_50px_rgba(95, 168, 255,0.6)] hover:bg-brand-blue-glow disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-300 cursor-pointer"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Download className={`w-5 h-5 ${downloading ? "animate-bounce" : ""}`} />
            {downloading
              ? (isRtl ? "جارٍ التنزيل..." : "Downloading...")
              : (isRtl ? "تنزيل ملف الشركة PDF" : "Download Company Profile PDF")}
          </motion.button>
        </motion.div>

        {/* Key Facts */}
        <motion.div
          className="grid grid-cols-2 md:grid-cols-3 gap-4"
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {KEY_FACTS.map((fact) => (
            <motion.div
              key={fact.label_en}
              variants={fadeUp}
              className="group glass-panel rounded-xl p-6 flex items-start gap-4 hover:border-brand-cyan/25 transition-all duration-300"
            >
              <div className="p-2.5 rounded-lg bg-brand-cyan/5 border border-brand-cyan/15 text-brand-cyan shrink-0 group-hover:bg-brand-cyan group-hover:text-brand-navy transition-all duration-300">
                <fact.icon className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-syne font-bold uppercase tracking-wider text-white/35">
                  {isRtl ? fact.label_ar : fact.label_en}
                </div>
                <div className="font-syne font-bold text-white text-sm mt-1">
                  {isRtl ? fact.value_ar : fact.value_en}
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Company Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          <motion.div
            className="flex flex-col gap-6"
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <span className="text-xs font-bold font-syne uppercase tracking-[0.25em] text-brand-cyan">
              {isRtl ? "من نحن" : "Overview"}
            </span>
            <h2 className="text-2xl md:text-3xl font-bold font-syne text-white uppercase">
              {isRtl ? "مهندسون الذكاء الاصطناعي للغد" : "Engineering the AI of Tomorrow"}
            </h2>
            <p className="text-white/65 leading-relaxed font-dm-sans">
              {isRtl
                ? "DevSmartX هي شركة متطورة في مجال الذكاء الاصطناعي وهندسة البرمجيات، مكرسة لبناء أنظمة رقمية ذكية تمكّن الشركات من التوسع والأتمتة والابتكار. تأسست في القاهرة، مصر، وتعمل اليوم من القاهرة وبني سويف، على يد فريق من المهندسين الطموحين ومتخصصي الذكاء الاصطناعي."
                : "DevSmartX is a next-generation AI and Software Engineering company dedicated to building intelligent digital ecosystems. Founded in Cairo, Egypt, and now working out of Cairo and Beni Suef, by a team of ambitious engineers and AI specialists, we bridge the gap between complex machine learning and practical business scale."}
            </p>
            <p className="text-white/50 leading-relaxed font-dm-sans text-sm">
              {isRtl
                ? "رؤيتنا: أن نصبح إحدى الشركات الرائدة في الذكاء الاصطناعي والتحول الرقمي في الشرق الأوسط وعالمياً. مهمتنا: مساعدة الشركات على أتمتة العمليات المتكررة، وزيادة الربحية، وتحسين اتخاذ القرارات باستخدام الذكاء الاصطناعي."
                : "Our vision is to become one of the leading AI and Digital Transformation companies in the Middle East and globally. Our mission: help businesses automate, increase profitability, reduce operational costs, and improve decision-making using AI."}
            </p>
          </motion.div>

          {/* AI Capabilities */}
          <motion.div
            className="flex flex-col gap-5"
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.1 }}
          >
            <span className="text-xs font-bold font-syne uppercase tracking-[0.25em] text-brand-cyan">
              {isRtl ? "قدراتنا في الذكاء الاصطناعي" : "AI Capabilities"}
            </span>
            <ul className="flex flex-col gap-3">
              {AI_CAPABILITIES.map((cap, i) => (
                <li key={i} className="flex items-center gap-3 text-sm text-white/60 font-dm-sans">
                  <CheckCircle className="w-4 h-4 text-brand-cyan shrink-0" />
                  <span>{isRtl ? cap.ar : cap.en}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* Tech Stack */}
        <div className="flex flex-col gap-10">
          <motion.div
            className="text-center flex flex-col items-center gap-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-xs font-bold font-syne uppercase tracking-[0.25em] text-brand-cyan">
              {isRtl ? "مجموعة التقنيات" : "Technology Stack"}
            </span>
            <h2 className="text-3xl md:text-4xl font-bold font-syne text-white uppercase">
              {isRtl ? "تقنياتنا الأساسية" : "Our Core Stack"}
            </h2>
            <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
          </motion.div>

          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5"
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {TECH_STACKS.map((stack) => (
              <motion.div key={stack.group_en} variants={fadeUp} className="glass-panel rounded-xl p-6 flex flex-col gap-4">
                <span className="text-xs font-bold font-syne uppercase tracking-widest text-brand-cyan">
                  {isRtl ? stack.group_ar : stack.group_en}
                </span>
                <div className="flex flex-wrap gap-2">
                  {stack.items.map((item) => (
                    <span key={item} className="px-2.5 py-1 rounded-full text-xs font-mono bg-white/[0.05] border border-white/8 text-white/55 hover:text-brand-cyan hover:border-brand-cyan/30 transition-colors cursor-default">
                      {item}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Contact CTA */}
        <motion.div
          className="relative rounded-2xl overflow-hidden border border-brand-cyan/15 p-10 md:p-14 flex flex-col md:flex-row items-center justify-between gap-8"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-brand-blue-primary/20 to-brand-navy/60 pointer-events-none" />
          <div className="absolute top-0 right-0 w-[300px] h-[300px] rounded-full bg-brand-cyan/8 blur-[80px] pointer-events-none" />

          <div className="relative flex flex-col gap-3">
            <h2 className="text-2xl md:text-3xl font-bold font-syne text-white uppercase">
              {isRtl ? "تحدث مع فريقنا" : "Talk to Our Team"}
            </h2>
            <p className="text-white/50 font-dm-sans">
              {isRtl
                ? "نرد خلال 24 ساعة على جميع الاستفسارات."
                : "We reply within 24 hours to all inquiries."}
            </p>
            <div className="flex flex-col gap-1.5 mt-1">
              <a href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(settings.email)}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-white/55 hover:text-brand-cyan text-sm font-dm-sans transition-colors">
                <Mail className="w-4 h-4" />
                {settings.email}
              </a>
              <a href={`tel:${settings.phone}`} className="flex items-center gap-2 text-white/55 hover:text-brand-cyan text-sm font-dm-sans transition-colors">
                <Phone className="w-4 h-4" />
                {settings.phone}
              </a>
              <span className="flex items-center gap-2 text-white/55 text-sm font-dm-sans">
                <MapPin className="w-4 h-4" />
                {settings.address}
              </span>
            </div>
          </div>

          <div className="relative flex flex-col gap-3 shrink-0">
            <a
              href={`/${locale}/contact`}
              className="flex items-center gap-2 px-7 py-3.5 rounded-full bg-brand-blue-electric text-white font-bold font-syne text-sm shadow-[0_0_20px_rgba(47, 111, 228,0.4)] hover:shadow-[0_0_40px_rgba(95, 168, 255,0.6)] hover:bg-brand-blue-glow transition-all duration-300"
            >
              {isRtl ? "تواصل معنا" : "Contact Us"}
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </a>
            <a
              href={`https://wa.me/${settings.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-7 py-3.5 rounded-full border border-white/10 text-white/65 hover:border-emerald-400/40 hover:text-emerald-400 font-syne font-bold text-sm transition-all duration-300"
            >
              <span>WhatsApp</span>
            </a>
          </div>
        </motion.div>
      </div>
    </main>
  );
}
