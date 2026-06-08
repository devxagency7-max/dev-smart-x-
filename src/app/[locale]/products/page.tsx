"use client";

import { useLocale } from "next-intl";
import { motion } from "framer-motion";
import { ExternalLink, CheckCircle, Zap, Clock, Rocket } from "lucide-react";

const PRODUCTS = [
  {
    id: "contractai",
    name_en: "ContractAI",
    name_ar: "ContractAI",
    status: "Live",
    desc_en: "Intelligent legal contract analysis platform powered by LLMs. Upload any PDF contract and get instant risk analysis, clause extraction, and compliance flags within seconds.",
    desc_ar: "منصة تحليل العقود القانونية الذكية المدعومة بنماذج اللغة الكبيرة. قم بتحميل أي عقد PDF واحصل على تحليل فوري للمخاطر واستخراج البنود وتنبيهات الامتثال في ثوانٍ.",
    features_en: ["PDF & Word document parsing", "Risk clause detection", "Multi-language support (AR/EN)", "Exportable reports", "Secure cloud storage"],
    features_ar: ["تحليل مستندات PDF وWord", "كشف البنود الخطرة", "دعم اللغات (عربي/إنجليزي)", "تقارير قابلة للتصدير", "تخزين سحابي آمن"],
    image: "/products/contractai.jpg",
    demo: "https://contractai.devsmartx.com",
    tech: ["Next.js", "Python", "LangChain", "Llama-3", "Pinecone"],
    color: "from-blue-600/20 to-cyan-500/10",
  },
  {
    id: "visionguard",
    name_en: "VisionGuard",
    name_ar: "VisionGuard",
    status: "Live",
    desc_en: "Real-time computer vision safety monitoring for industrial environments. Detect PPE violations, unauthorized access, and safety incidents automatically via CCTV cameras.",
    desc_ar: "مراقبة السلامة بالرؤية الحاسوبية في الوقت الفعلي للبيئات الصناعية. اكتشف مخالفات معدات الحماية والدخول غير المصرح به وحوادث السلامة تلقائياً عبر كاميرات المراقبة.",
    features_en: ["YOLOv8 PPE detection", "Real-time alerts", "Dashboard analytics", "Multi-camera support", "< 250ms latency"],
    features_ar: ["كشف معدات الحماية بـ YOLOv8", "تنبيهات فورية", "لوحة تحليلات", "دعم كاميرات متعددة", "زمن استجابة أقل من 250 مللي ثانية"],
    image: "/products/visionguard.jpg",
    demo: "https://visionguard.devsmartx.com",
    tech: ["Python", "YOLOv8", "PyTorch", "WebSockets", "Docker"],
    color: "from-purple-600/20 to-blue-500/10",
  },
  {
    id: "recruitx",
    name_en: "RecruitX",
    name_ar: "RecruitX",
    status: "Beta",
    desc_en: "AI-powered CV screening and candidate matching engine. Process thousands of resumes, match skills semantically, and schedule interviews automatically.",
    desc_ar: "محرك فرز السير الذاتية ومطابقة المرشحين بالذكاء الاصطناعي. معالجة آلاف السير الذاتية ومطابقة المهارات دلالياً وجدولة المقابلات تلقائياً.",
    features_en: ["Semantic skill matching", "Bulk CV processing", "ATS integration", "Interview scheduling", "Bias-free ranking"],
    features_ar: ["مطابقة دلالية للمهارات", "معالجة جماعية للسير الذاتية", "تكامل مع أنظمة التتبع", "جدولة المقابلات", "تصنيف خالٍ من التحيز"],
    image: "/products/recruitx.jpg",
    demo: "https://recruitx.devsmartx.com",
    tech: ["React", "FastAPI", "OpenAI Embeddings", "PostgreSQL"],
    color: "from-emerald-600/20 to-teal-500/10",
  },
  {
    id: "erpcorex",
    name_en: "ERPCoreX",
    name_ar: "ERPCoreX",
    status: "Coming Soon",
    desc_en: "Next-generation cloud ERP platform built for Middle Eastern enterprises. Full Arabic RTL support, multi-currency, and AI-driven forecasting built-in from day one.",
    desc_ar: "منصة ERP سحابية من الجيل التالي مبنية للمؤسسات في الشرق الأوسط. دعم كامل للعربية RTL، وعملات متعددة، وتنبؤ مدعوم بالذكاء الاصطناعي من اليوم الأول.",
    features_en: ["Full Arabic RTL support", "Multi-currency & VAT", "AI demand forecasting", "Custom module builder", "Cloud-native auto-scaling"],
    features_ar: ["دعم كامل للعربية RTL", "عملات متعددة وضريبة القيمة المضافة", "تنبؤ بالطلب بالذكاء الاصطناعي", "منشئ وحدات مخصص", "توسع تلقائي سحابي"],
    image: "/products/erpcorex.jpg",
    demo: null,
    tech: ["ASP.NET Core", "React", "PostgreSQL", "Azure", "Docker"],
    color: "from-orange-600/20 to-amber-500/10",
  },
];

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ComponentType<any> }> = {
  Live: { label: "Live", color: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20", icon: Zap },
  Beta: { label: "Beta", color: "text-amber-400 bg-amber-400/10 border-amber-400/20", icon: Clock },
  "Coming Soon": { label: "Coming Soon", color: "text-purple-400 bg-purple-400/10 border-purple-400/20", icon: Rocket },
};

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.19, 1, 0.22, 1] as const } },
};

export default function ProductsPage() {
  const locale = useLocale();
  const isRtl = locale === "ar";

  return (
    <main className="min-h-screen bg-transparent pt-28 pb-24 px-6 overflow-x-hidden">
      <div className="fixed inset-0 pointer-events-none -z-10">
        <div className="absolute top-1/3 right-1/4 w-[600px] h-[600px] rounded-full bg-brand-blue-electric/7 blur-[120px]" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-brand-cyan/5 blur-[100px]" />
      </div>

      <div className="max-w-7xl mx-auto flex flex-col gap-16">

        {/* Header */}
        <motion.div
          className="text-center flex flex-col items-center gap-5"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <span className="text-xs font-bold font-syne uppercase tracking-[0.25em] text-brand-cyan">
            {isRtl ? "منتجاتنا" : "Our Products"}
          </span>
          <h1 className="text-4xl md:text-6xl font-bold font-syne text-white uppercase tracking-tight">
            {isRtl ? "منتجات DevSmartX" : "DevSmartX Products"}
          </h1>
          <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
          <p className="text-white/50 text-lg max-w-2xl leading-relaxed font-dm-sans">
            {isRtl
              ? "منتجات جاهزة للاستخدام مبنية على تقنياتنا الأكثر طلباً."
              : "Production-ready products built on our most-demanded technologies — available to deploy today."}
          </p>
        </motion.div>

        {/* Products grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {PRODUCTS.map((product, i) => {
            const status = STATUS_CONFIG[product.status];
            const StatusIcon = status.icon;

            return (
              <motion.div
                key={product.id}
                className="group relative glass-panel rounded-2xl overflow-hidden flex flex-col hover:border-brand-cyan/25 transition-all duration-300"
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                whileHover={{ y: -4 }}
              >
                {/* Background gradient */}
                <div className={`absolute inset-0 bg-gradient-to-br ${product.color} pointer-events-none opacity-50 group-hover:opacity-100 transition-opacity duration-500`} />

                {/* Image area */}
                <div className="relative h-48 bg-brand-navy/40 overflow-hidden">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={isRtl ? product.name_ar : product.name_en}
                      className="w-full h-full object-cover opacity-40 group-hover:opacity-60 transition-opacity duration-500"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="font-syne font-bold text-4xl text-brand-cyan/20">
                        {product.name_en}
                      </span>
                    </div>
                  )}

                  {/* Status badge */}
                  <div className={`absolute top-4 left-4 flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold font-syne border ${status.color}`}>
                    <StatusIcon className="w-3 h-3" />
                    {product.status}
                  </div>
                </div>

                {/* Content */}
                <div className="relative flex flex-col gap-5 p-7 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-syne font-bold text-2xl text-white group-hover:text-brand-cyan transition-colors">
                      {isRtl ? product.name_ar : product.name_en}
                    </h2>
                    {product.demo && (
                      <a
                        href={product.demo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 p-2 rounded-lg border border-white/10 text-white/30 hover:text-brand-cyan hover:border-brand-cyan/30 transition-all"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>

                  <p className="text-white/55 text-sm leading-relaxed font-dm-sans">
                    {isRtl ? product.desc_ar : product.desc_en}
                  </p>

                  {/* Features */}
                  <ul className="grid grid-cols-1 gap-2">
                    {(isRtl ? product.features_ar : product.features_en).map((feat, j) => (
                      <li key={j} className="flex items-center gap-2.5 text-sm text-white/50 font-dm-sans">
                        <CheckCircle className="w-3.5 h-3.5 text-brand-cyan shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Tech tags */}
                  <div className="flex flex-wrap gap-2 pt-3 border-t border-white/5">
                    {product.tech.map((t) => (
                      <span key={t} className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-white/[0.04] border border-white/8 text-white/40">
                        {t}
                      </span>
                    ))}
                  </div>

                  {/* CTA */}
                  {product.demo ? (
                    <a
                      href={product.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-brand-blue-electric/10 border border-brand-blue-electric/20 text-brand-cyan font-syne font-bold text-sm hover:bg-brand-blue-electric hover:text-white hover:border-brand-blue-electric transition-all duration-300"
                    >
                      {isRtl ? "جرّب الآن" : "Try Demo"}
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  ) : (
                    <div className="mt-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white/[0.03] border border-white/8 text-white/30 font-syne font-bold text-sm cursor-not-allowed">
                      {isRtl ? "قريباً" : "Coming Soon"}
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
