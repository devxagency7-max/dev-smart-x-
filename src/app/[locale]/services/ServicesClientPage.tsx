"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import {
  Globe, Layers, Smartphone, Zap, ShieldCheck, BarChart2, Cpu, Bot,
  GitBranch, Cloud, Package, ArrowRight, CheckCircle, ChevronRight,
  Code2, Palette, Database, Brain, Settings2, Server, Building2,
  Coins, Boxes, Users, Factory, BarChart, HeartPulse, GraduationCap,
  Landmark, ShoppingCart, Truck, Scale, Store, ChevronDown,
  LayoutDashboard, LineChart, Workflow, SearchCode, MonitorSmartphone,
  Paintbrush, Map, Eye, TrendingUp, Link2, CreditCard, Puzzle,
  Network, FlaskConical, BarChart3, MessageSquare, Repeat2, FileCode2,
  HardDrive, Activity, Banknote, Receipt, ClipboardList, CalendarClock,
  Star, BookOpen, Wrench, PieChart, UserCheck, Award, ChevronUp,
} from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
//  SERVICE TAXONOMY  —  8 pillars, each with sub-services
// ─────────────────────────────────────────────────────────────────────────────

interface SubService { en: string; ar: string; icon: React.ComponentType<any>; }
interface ServicePillar {
  id: string;
  icon: React.ComponentType<any>;
  color: string;           // accent colour for this pillar
  en: string; ar: string;
  desc_en: string; desc_ar: string;
  subs: SubService[];
}

const PILLARS: ServicePillar[] = [
  {
    id: "web",
    icon: Globe, color: "#2F6FE4",
    en: "Web Development",      ar: "تطوير الويب",
    desc_en: "Full-spectrum web engineering — from lightning-fast frontends to bulletproof backends, built for scale.",
    desc_ar: "هندسة ويب شاملة — من واجهات أمامية فائقة السرعة إلى خلفيات متينة مبنية للتوسع.",
    subs: [
      { en: "Frontend Development",          ar: "تطوير الواجهة الأمامية",       icon: MonitorSmartphone },
      { en: "Backend Development",           ar: "تطوير الواجهة الخلفية",        icon: Server },
      { en: "Full-Stack Development",        ar: "تطوير متكامل",                 icon: Layers },
      { en: "Responsive Web Design",         ar: "تصميم متجاوب",                icon: Smartphone },
      { en: "Cross-Browser Compatibility",   ar: "توافق عبر المتصفحات",          icon: ShieldCheck },
      { en: "Progressive Web Apps (PWA)",    ar: "تطبيقات ويب تقدمية",          icon: Zap },
      { en: "Single Page Applications",      ar: "تطبيقات أحادية الصفحة",       icon: Code2 },
      { en: "Web Performance Optimization",  ar: "تحسين أداء الويب",            icon: TrendingUp },
      { en: "Website Maintenance & Support", ar: "صيانة ودعم المواقع",          icon: Wrench },
    ],
  },
  {
    id: "uiux",
    icon: Palette, color: "#5FA8FF",
    en: "UI / UX Design",       ar: "تصميم تجربة المستخدم",
    desc_en: "Research-driven design that converts. Every pixel engineered around human behaviour and business outcomes.",
    desc_ar: "تصميم مبني على البحث يحقق نتائج. كل تفصيلة مهندسة حول سلوك المستخدم وأهداف الأعمال.",
    subs: [
      { en: "UI Design",            ar: "تصميم الواجهات",             icon: Paintbrush },
      { en: "UX Research",          ar: "بحث تجربة المستخدم",         icon: SearchCode },
      { en: "UX Wireframing",       ar: "التخطيط البنيوي",            icon: LayoutDashboard },
      { en: "Prototyping",          ar: "النمذجة الأولية",            icon: Puzzle },
      { en: "Design Systems",       ar: "أنظمة التصميم",              icon: Layers },
      { en: "User Journey Mapping", ar: "رسم رحلة المستخدم",         icon: Map },
      { en: "Mobile-First Design",  ar: "تصميم للجوال أولاً",         icon: Smartphone },
      { en: "Accessibility (WCAG)", ar: "إمكانية الوصول",             icon: Eye },
    ],
  },
  {
    id: "backend",
    icon: Database, color: "#4fa3e0",
    en: "Backend & APIs",       ar: "الخلفيات وواجهات برمجة التطبيقات",
    desc_en: "Scalable server architecture, secure APIs, and seamless integrations powering your digital product.",
    desc_ar: "بنية خادم قابلة للتوسع وواجهات برمجة آمنة وتكاملات سلسة تُشغّل منتجك الرقمي.",
    subs: [
      { en: "RESTful APIs",                  ar: "واجهات REST",                   icon: Link2 },
      { en: "GraphQL APIs",                  ar: "واجهات GraphQL",                icon: Network },
      { en: "Authentication & Authorization",ar: "المصادقة والتفويض",            icon: ShieldCheck },
      { en: "Database Design",               ar: "تصميم قواعد البيانات",          icon: Database },
      { en: "Payment Gateway Integration",   ar: "بوابات الدفع الإلكتروني",      icon: CreditCard },
      { en: "Third-Party API Integration",   ar: "تكامل واجهات برمجة خارجية",    icon: Puzzle },
      { en: "Microservices Architecture",    ar: "هندسة الخدمات المصغّرة",       icon: GitBranch },
    ],
  },
  {
    id: "ai",
    icon: Brain, color: "#2F6FE4",
    en: "AI & Data",            ar: "الذكاء الاصطناعي والبيانات",
    desc_en: "From raw data to revenue-generating intelligence. We build, train, and deploy custom AI systems.",
    desc_ar: "من البيانات الخام إلى ذكاء يولّد إيرادات. نبني وندرّب وننشر أنظمة ذكاء اصطناعي مخصصة.",
    subs: [
      { en: "Data Analysis",              ar: "تحليل البيانات",                icon: BarChart2 },
      { en: "Data Visualization",         ar: "تصوير البيانات",               icon: BarChart3 },
      { en: "Machine Learning Models",    ar: "نماذج التعلم الآلي",            icon: FlaskConical },
      { en: "Deep Learning",              ar: "التعلم العميق",                 icon: Brain },
      { en: "Predictive Analytics",       ar: "التحليلات التنبؤية",            icon: TrendingUp },
      { en: "Recommendation Systems",     ar: "أنظمة التوصية",                icon: Star },
      { en: "AI Automation",              ar: "أتمتة الذكاء الاصطناعي",       icon: Bot },
      { en: "Chatbots & AI Assistants",   ar: "روبوتات دردشة ومساعدون ذكيون", icon: MessageSquare },
    ],
  },
  {
    id: "automation",
    icon: Settings2, color: "#5FA8FF",
    en: "Automation",           ar: "الأتمتة",
    desc_en: "Eliminate repetitive work. We automate complex business processes so your team focuses on what matters.",
    desc_ar: "تخلّص من العمل المتكرر. نُؤتمت العمليات المعقدة ليتركّز فريقك على ما يهم.",
    subs: [
      { en: "Workflow Automation",          ar: "أتمتة سير العمل",              icon: Workflow },
      { en: "Business Process Automation",  ar: "أتمتة العمليات التجارية",      icon: Repeat2 },
      { en: "Web Scraping",                 ar: "استخلاص بيانات الويب",         icon: FileCode2 },
      { en: "RPA Solutions",                ar: "حلول أتمتة العمليات الروبوتية",icon: Bot },
      { en: "No-Code / Low-Code Automation",ar: "أتمتة بدون/قليل كود",         icon: Zap },
    ],
  },
  {
    id: "cloud",
    icon: Cloud, color: "#4fa3e0",
    en: "Cloud & DevOps",       ar: "السحابة وعمليات التطوير",
    desc_en: "Resilient cloud infrastructure with automated pipelines, zero-downtime deployments, and 24/7 monitoring.",
    desc_ar: "بنية سحابية مرنة مع خطوط أنابيب تلقائية ونشر بدون توقف ومراقبة على مدار الساعة.",
    subs: [
      { en: "Cloud Deployment",        ar: "النشر السحابي",              icon: Cloud },
      { en: "Server Configuration",    ar: "إعداد الخوادم",              icon: Server },
      { en: "CI / CD Pipelines",       ar: "خطوط CI/CD",                 icon: GitBranch },
      { en: "Docker & Containerization",ar: "Docker والحاويات",          icon: Package },
      { en: "Hosting & Domain Setup",  ar: "الاستضافة وإعداد الدومين",   icon: HardDrive },
      { en: "Performance Monitoring",  ar: "مراقبة الأداء",             icon: Activity },
    ],
  },
  {
    id: "erp",
    icon: Building2, color: "#2F6FE4",
    en: "ERP Solutions",        ar: "حلول ERP المؤسسية",
    desc_en: "End-to-end enterprise resource planning — from architecture design to custom modules that fit your exact workflow.",
    desc_ar: "تخطيط موارد المؤسسة من الألف إلى الياء — من تصميم البنية إلى وحدات مخصصة تناسب سير عملك تماماً.",
    subs: [
      { en: "ERP System Design",           ar: "تصميم نظام ERP",             icon: LayoutDashboard },
      { en: "ERP Architecture Planning",   ar: "تخطيط بنية ERP",            icon: Network },
      { en: "Custom ERP Development",      ar: "تطوير ERP مخصص",           icon: Code2 },
      { en: "Modular ERP Systems",         ar: "أنظمة ERP معيارية",         icon: Puzzle },
      { en: "Cloud-Based ERP",             ar: "ERP سحابي",                 icon: Cloud },
      { en: "On-Premise ERP",              ar: "ERP محلي",                  icon: Server },
    ],
  },
  {
    id: "erpmodules",
    icon: Package, color: "#5FA8FF",
    en: "ERP Modules",          ar: "وحدات ERP",
    desc_en: "Every department, fully integrated. Finance, HR, Inventory, Manufacturing, CRM — all in one intelligent system.",
    desc_ar: "كل قسم متكامل بالكامل. المالية، الموارد البشرية، المخزون، التصنيع، إدارة العملاء — في نظام ذكي واحد.",
    subs: [
      { en: "Accounting Modules",          ar: "وحدات المحاسبة",            icon: Coins },
      { en: "Financial Reporting",         ar: "التقارير المالية",           icon: BarChart2 },
      { en: "General Ledger (GL)",         ar: "دفتر الأستاذ العام",         icon: BookOpen },
      { en: "Accounts Payable & Receivable",ar: "الذمم الدائنة والمدينة",  icon: Receipt },
      { en: "Invoicing Systems",           ar: "أنظمة الفوترة",             icon: Banknote },
      { en: "Tax Management",              ar: "إدارة الضرائب",             icon: ClipboardList },
      { en: "Budgeting & Forecasting",     ar: "الميزانية والتنبؤ",          icon: LineChart },
      { en: "Inventory Management",        ar: "إدارة المخزون",             icon: Boxes },
      { en: "Warehouse Management",        ar: "إدارة المستودعات",          icon: Package },
      { en: "Supply Chain Automation",     ar: "أتمتة سلسلة التوريد",      icon: Truck },
      { en: "Procurement Systems",         ar: "أنظمة المشتريات",          icon: ShoppingCart },
      { en: "HR Management (HRMS)",        ar: "إدارة الموارد البشرية",     icon: Users },
      { en: "Attendance & Leave Mgmt.",    ar: "إدارة الحضور والإجازات",    icon: CalendarClock },
      { en: "Payroll Systems",             ar: "أنظمة الرواتب",            icon: Coins },
      { en: "Performance Evaluation",      ar: "تقييم الأداء",              icon: Award },
      { en: "Production Planning",         ar: "تخطيط الإنتاج",            icon: Factory },
      { en: "Quality Control Systems",     ar: "أنظمة مراقبة الجودة",      icon: ShieldCheck },
      { en: "CRM (Integrated)",            ar: "إدارة علاقات العملاء",      icon: UserCheck },
      { en: "Sales Pipeline Management",   ar: "إدارة خط مبيعات",          icon: TrendingUp },
      { en: "ERP Dashboards & BI",         ar: "لوحات ERP والذكاء التجاري", icon: PieChart },
      { en: "Real-Time Data Monitoring",   ar: "مراقبة البيانات الفورية",   icon: Activity },
    ],
  },
];

// ── Industries ──────────────────────────────────────────────────────────────
const INDUSTRIES = [
  { icon: HeartPulse,    en: "Healthcare",    ar: "الرعاية الصحية" },
  { icon: GraduationCap, en: "Education",     ar: "التعليم" },
  { icon: Landmark,      en: "Finance",       ar: "المالية" },
  { icon: ShoppingCart,  en: "E-Commerce",    ar: "التجارة الإلكترونية" },
  { icon: Factory,       en: "Manufacturing", ar: "التصنيع" },
  { icon: Users,         en: "HR & Recruiting",ar: "الموارد البشرية" },
  { icon: Scale,         en: "Legal",         ar: "القانونية" },
  { icon: Truck,         en: "Logistics",     ar: "اللوجستيات" },
  { icon: Store,         en: "Retail",        ar: "التجزئة" },
  { icon: Building2,     en: "Government",    ar: "الحكومة" },
];

// ── Process ──────────────────────────────────────────────────────────────────
const PROCESS = [
  { num: "01", en: "Discovery",      ar: "الاستكشاف",          desc_en: "Deep-dive into operations, pain points and business goals.",   desc_ar: "تحليل معمق للعمليات والتحديات والأهداف." },
  { num: "02", en: "Analysis",       ar: "التحليل",             desc_en: "Data audit, feasibility mapping, and ROI modeling.",          desc_ar: "مراجعة البيانات وتحديد الجدوى ونمذجة العائد." },
  { num: "03", en: "Design",         ar: "التصميم",             desc_en: "Wireframes, prototypes, and design system creation.",         desc_ar: "التخطيط البنيوي والنماذج وأنظمة التصميم." },
  { num: "04", en: "Development",    ar: "التطوير",             desc_en: "Sprint-based engineering with continuous delivery.",          desc_ar: "هندسة قائمة على السبرينت مع تسليم مستمر." },
  { num: "05", en: "AI Integration", ar: "دمج الذكاء الاصطناعي",desc_en: "Model training, fine-tuning, and deployment pipelines.",     desc_ar: "تدريب النماذج وضبطها ونشر خطوط المعالجة." },
  { num: "06", en: "Deploy & Scale", ar: "النشر والتوسع",       desc_en: "Cloud deployment, monitoring, and iterative scaling.",       desc_ar: "النشر السحابي والمراقبة والتوسع التكراري." },
];

// ── Animation variants ──────────────────────────────────────────────────────
const fadeUp = {
  hidden:  { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.19, 1, 0.22, 1] as const } },
};
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.07 } } };

// ─────────────────────────────────────────────────────────────────────────────
export default function ServicesClientPage({ services: _services }: { services: unknown[] }) {
  const locale = useLocale();
  const isRtl  = locale === "ar";
  const [activeId, setActiveId] = useState<string>("web");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const activePillar = PILLARS.find(p => p.id === activeId)!;

  const toggleExpand = (id: string) => {
    setExpanded(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  return (
    <main className="min-h-screen bg-transparent pt-28 pb-24 overflow-x-hidden">

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <motion.div
        className="text-center flex flex-col items-center gap-5 max-w-3xl mx-auto px-6 mb-20"
        initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}
      >
        <span className="text-xs font-bold font-syne uppercase tracking-[0.28em] text-brand-cyan">
          {isRtl ? "ما نبنيه" : "What We Build"}
        </span>
        <h1 className="text-4xl md:text-6xl font-bold font-syne text-white uppercase tracking-tight leading-tight">
          {isRtl ? "خدماتنا الشاملة" : (
            <><span style={{ color: "#2F6FE4" }}>Full-Spectrum</span> Digital Solutions</>
          )}
        </h1>
        <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
        <p className="text-white/50 text-lg leading-relaxed font-dm-sans">
          {isRtl
            ? "كل حل مصمم حول منطق عملك — لا قوالب جاهزة، لا حلول عامة."
            : "Every solution is engineered around your business logic — no templates, no generic answers."}
        </p>

        {/* Stat pills */}
        <div className="flex flex-wrap justify-center gap-3 mt-2">
          {[
            { n: "8",    l: isRtl ? "خدمات رئيسية"  : "Core Services"    },
            { n: "80+",  l: isRtl ? "تخصص فرعي"     : "Sub-Specialties"  },
            { n: "10+",  l: isRtl ? "قطاع مخدوم"    : "Industries Served" },
            { n: "100%", l: isRtl ? "تخصيص كامل"    : "Custom Built"      },
          ].map(s => (
            <div key={s.n} className="flex items-center gap-2 px-4 py-2 rounded-full"
                 style={{ border: "1px solid rgba(47, 111, 228,0.2)", background: "rgba(47, 111, 228,0.05)" }}>
              <span className="font-syne font-black text-brand-cyan text-sm">{s.n}</span>
              <span className="text-white/45 text-xs font-dm-sans">{s.l}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* ── Service Explorer ─────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-6 mb-24">
        <div className="flex flex-col lg:flex-row gap-0 rounded-2xl overflow-hidden"
             style={{ border: "1px solid rgba(255,255,255,0.06)", background: "rgba(11,31,58,0.3)" }}>

          {/* Left tab rail */}
          <div className="lg:w-72 flex-shrink-0 border-b lg:border-b-0 lg:border-r border-white/5 flex lg:flex-col overflow-x-auto lg:overflow-x-visible">
            {PILLARS.map(p => {
              const Icon = p.icon;
              const isActive = p.id === activeId;
              return (
                <button
                  key={p.id}
                  onClick={() => setActiveId(p.id)}
                  className="relative flex items-center gap-3 px-5 py-4 text-left shrink-0 lg:shrink transition-all duration-200 group"
                  style={{
                    background: isActive ? `linear-gradient(90deg, ${p.color}14, transparent)` : "transparent",
                    borderLeft: isActive ? `3px solid ${p.color}` : "3px solid transparent",
                  }}
                >
                  {/* Active indicator dot */}
                  {isActive && (
                    <motion.div
                      layoutId="tab-indicator"
                      className="absolute inset-y-0 left-0 w-full pointer-events-none"
                      style={{ background: `linear-gradient(90deg, ${p.color}12, transparent)` }}
                    />
                  )}
                  <div
                    className="relative p-2 rounded-lg flex-shrink-0 transition-all duration-200"
                    style={{
                      background: isActive ? p.color + "22" : "rgba(255,255,255,0.03)",
                      border: `1px solid ${isActive ? p.color + "44" : "rgba(255,255,255,0.06)"}`,
                    }}
                  >
                    <Icon className="w-4 h-4" style={{ color: isActive ? p.color : "rgba(255,255,255,0.35)" }} />
                  </div>
                  <div className="hidden lg:flex flex-col gap-0.5 min-w-0">
                    <span
                      className="font-syne font-bold text-[12px] leading-tight transition-colors duration-200 truncate"
                      style={{ color: isActive ? "#ffffff" : "rgba(255,255,255,0.5)" }}
                    >
                      {isRtl ? p.ar : p.en}
                    </span>
                    <span className="text-[10px] font-dm-sans" style={{ color: isActive ? p.color : "rgba(255,255,255,0.25)" }}>
                      {p.subs.length} {isRtl ? "تخصص" : "specialties"}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right detail pane */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeId}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{    opacity: 0, x: -18 }}
              transition={{ duration: 0.3, ease: [0.19, 1, 0.22, 1] }}
              className="flex-1 p-8 flex flex-col gap-8"
            >
              {/* Pillar header */}
              <div className="flex items-start gap-5">
                <div
                  className="p-4 rounded-2xl flex-shrink-0"
                  style={{
                    background: activePillar.color + "18",
                    border: `1px solid ${activePillar.color}30`,
                    boxShadow: `0 0 30px ${activePillar.color}18`,
                  }}
                >
                  <activePillar.icon className="w-8 h-8" style={{ color: activePillar.color }} />
                </div>
                <div>
                  <h2 className="font-syne font-black text-2xl text-white">
                    {isRtl ? activePillar.ar : activePillar.en}
                  </h2>
                  <p className="mt-1.5 text-white/50 text-sm leading-relaxed font-dm-sans max-w-xl">
                    {isRtl ? activePillar.desc_ar : activePillar.desc_en}
                  </p>
                </div>
              </div>

              {/* Sub-services grid */}
              <motion.div
                className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3"
                variants={stagger} initial="hidden" animate="visible"
              >
                {activePillar.subs.map((sub, i) => {
                  const SubIcon = sub.icon;
                  return (
                    <motion.div
                      key={i}
                      variants={fadeUp}
                      className="group flex items-center gap-3 p-4 rounded-xl cursor-default transition-all duration-300"
                      style={{
                        background: "rgba(255,255,255,0.025)",
                        border: "1px solid rgba(255,255,255,0.05)",
                      }}
                      whileHover={{
                        background: activePillar.color + "12",
                        borderColor: activePillar.color + "35",
                        y: -2,
                        transition: { duration: 0.2 },
                      }}
                    >
                      <div
                        className="p-2 rounded-lg flex-shrink-0 transition-all duration-300"
                        style={{
                          background: "rgba(47, 111, 228,0.06)",
                          border: "1px solid rgba(47, 111, 228,0.12)",
                        }}
                      >
                        <SubIcon className="w-4 h-4 group-hover:scale-110 transition-transform duration-200"
                                 style={{ color: activePillar.color }} />
                      </div>
                      <span className="font-dm-sans text-sm text-white/65 group-hover:text-white/90 transition-colors duration-200 leading-tight">
                        {isRtl ? sub.ar : sub.en}
                      </span>
                    </motion.div>
                  );
                })}
              </motion.div>

              {/* CTA row */}
              <div className="flex items-center gap-4 pt-2 border-t border-white/5">
                <a
                  href={`/${locale}/contact`}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-syne font-bold text-sm text-white transition-all duration-300"
                  style={{
                    background: `linear-gradient(135deg, ${activePillar.color}33, ${activePillar.color}18)`,
                    border: `1px solid ${activePillar.color}44`,
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = `linear-gradient(135deg, ${activePillar.color}55, ${activePillar.color}33)`)}
                  onMouseLeave={e => (e.currentTarget.style.background = `linear-gradient(135deg, ${activePillar.color}33, ${activePillar.color}18)`)}
                >
                  {isRtl ? "ابدأ مشروعك" : "Start a Project"}
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </a>
                <span className="text-white/25 text-xs font-dm-sans">
                  {isRtl ? `${activePillar.subs.length} تخصص متاح` : `${activePillar.subs.length} specialties available`}
                </span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* ── All Services Quick-View (accordion) ──────────────────────────── */}
      <div className="max-w-7xl mx-auto px-6 mb-24">
        <motion.div className="text-center flex flex-col items-center gap-4 mb-12"
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
          <span className="text-xs font-bold font-syne uppercase tracking-[0.25em] text-brand-cyan">
            {isRtl ? "كل خدماتنا" : "Full Catalogue"}
          </span>
          <h2 className="text-3xl md:text-5xl font-bold font-syne text-white uppercase tracking-tight">
            {isRtl ? "استكشف الكامل" : "Everything We Do"}
          </h2>
          <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
        </motion.div>

        <motion.div className="flex flex-col gap-2"
          variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }}>
          {PILLARS.map(p => {
            const Icon = p.icon;
            const isOpen = expanded.has(p.id);
            return (
              <motion.div key={p.id} variants={fadeUp}
                className="rounded-xl overflow-hidden"
                style={{ border: `1px solid ${isOpen ? p.color + "30" : "rgba(255,255,255,0.06)"}`, background: isOpen ? p.color + "08" : "rgba(11,31,58,0.35)", transition: "all 0.3s ease" }}>
                <button
                  onClick={() => toggleExpand(p.id)}
                  className="w-full flex items-center gap-4 p-5 text-left"
                >
                  <div className="p-2.5 rounded-xl flex-shrink-0"
                       style={{ background: p.color + "18", border: `1px solid ${p.color}30` }}>
                    <Icon className="w-5 h-5" style={{ color: p.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3">
                      <span className="font-syne font-bold text-white text-base">{isRtl ? p.ar : p.en}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-syne font-bold"
                            style={{ color: p.color, background: p.color + "15", border: `1px solid ${p.color}25` }}>
                        {p.subs.length}
                      </span>
                    </div>
                    <p className="text-white/35 text-xs font-dm-sans mt-0.5 truncate max-w-2xl">
                      {isRtl ? p.desc_ar : p.desc_en}
                    </p>
                  </div>
                  <div className="flex-shrink-0 transition-transform duration-300" style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0deg)" }}>
                    <ChevronDown className="w-5 h-5 text-white/30" />
                  </div>
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{    height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: [0.19, 1, 0.22, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                        {p.subs.map((sub, i) => {
                          const SubIcon = sub.icon;
                          return (
                            <div key={i} className="flex items-center gap-2.5 p-3 rounded-lg group"
                                 style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.05)" }}>
                              <CheckCircle className="w-3.5 h-3.5 flex-shrink-0" style={{ color: p.color }} />
                              <span className="text-white/60 text-xs font-dm-sans leading-tight">
                                {isRtl ? sub.ar : sub.en}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {/* ── Process ──────────────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-6 mb-24">
        <motion.div className="text-center flex flex-col items-center gap-4 mb-12"
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
          <span className="text-xs font-bold font-syne uppercase tracking-[0.25em] text-brand-cyan">
            {isRtl ? "كيف نعمل" : "How We Work"}
          </span>
          <h2 className="text-3xl md:text-5xl font-bold font-syne text-white uppercase tracking-tight">
            {isRtl ? "منهجية العمل" : "Our Process"}
          </h2>
          <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
        </motion.div>

        <motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-white/5 rounded-2xl overflow-hidden border border-white/5"
          variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true }}>
          {PROCESS.map(step => (
            <motion.div key={step.num} variants={fadeUp}
              className="relative p-8 bg-background-dark hover:bg-brand-navy/30 transition-colors duration-300 flex flex-col gap-4 group">
              <span className="absolute top-4 left-4 font-syne font-bold text-6xl text-white/[0.035] select-none">{step.num}</span>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center mt-2"
                   style={{ background: "rgba(47, 111, 228,0.1)", border: "1px solid rgba(47, 111, 228,0.2)" }}>
                <ChevronRight className="w-4 h-4 text-brand-cyan" />
              </div>
              <h3 className="font-syne font-bold text-white text-lg group-hover:text-brand-cyan transition-colors duration-300">
                {isRtl ? step.ar : step.en}
              </h3>
              <p className="text-white/45 text-sm leading-relaxed font-dm-sans">
                {isRtl ? step.desc_ar : step.desc_en}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* ── Industries ───────────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-6 mb-24">
        <motion.div className="text-center flex flex-col items-center gap-4 mb-12"
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
          <span className="text-xs font-bold font-syne uppercase tracking-[0.25em] text-brand-cyan">
            {isRtl ? "القطاعات" : "Industries"}
          </span>
          <h2 className="text-3xl md:text-5xl font-bold font-syne text-white uppercase tracking-tight">
            {isRtl ? "القطاعات التي نخدمها" : "Industries We Serve"}
          </h2>
          <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
        </motion.div>

        <motion.div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4"
          variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true }}>
          {INDUSTRIES.map(ind => {
            const IC = ind.icon;
            return (
              <motion.div key={ind.en} variants={fadeUp}
                className="group glass-panel rounded-xl p-6 flex flex-col items-center gap-3 hover:border-brand-cyan/25 transition-all duration-300 cursor-default"
                whileHover={{ y: -4 }}>
                <div className="p-3 rounded-xl bg-brand-cyan/5 border border-brand-cyan/15 text-brand-cyan group-hover:bg-brand-cyan group-hover:text-brand-navy transition-all duration-300">
                  <IC className="w-5 h-5" />
                </div>
                <span className="font-syne font-bold text-sm text-white/70 text-center group-hover:text-white transition-colors">
                  {isRtl ? ind.ar : ind.en}
                </span>
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {/* ── CTA ──────────────────────────────────────────────────────────── */}
      <div className="max-w-5xl mx-auto px-6">
        <motion.div className="relative rounded-2xl overflow-hidden border border-brand-cyan/15 p-10 md:p-16 text-center flex flex-col items-center gap-6"
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}>
          <div className="absolute inset-0 bg-gradient-to-br from-brand-blue-primary/20 to-brand-navy/60 pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-brand-cyan/8 blur-[80px] pointer-events-none" />
          <span className="relative text-xs font-bold font-syne uppercase tracking-[0.25em] text-brand-cyan">
            {isRtl ? "ابدأ الآن" : "Get Started"}
          </span>
          <h2 className="relative text-3xl md:text-5xl font-bold font-syne text-white uppercase leading-tight">
            {isRtl ? "جاهز لبناء شيء ذكي؟" : (<>Ready to Build Something <span className="text-brand-cyan">Intelligent?</span></>)}
          </h2>
          <p className="relative text-white/55 max-w-xl text-lg font-dm-sans">
            {isRtl
              ? "دعنا نحلل عملك ونصمم حلاً يولد نتائج حقيقية وقابلة للقياس."
              : "Let's analyze your business and design a solution that generates real, measurable results."}
          </p>
          <a href={`/${locale}/contact`}
            className="relative flex items-center gap-2 px-8 py-4 rounded-full bg-brand-blue-electric text-white font-bold font-syne text-sm shadow-[0_0_30px_rgba(47, 111, 228,0.4)] hover:shadow-[0_0_50px_rgba(95, 168, 255,0.6)] hover:bg-brand-blue-glow transition-all duration-300">
            {isRtl ? "ابدأ مشروعك" : "Start a Project"}
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </a>
        </motion.div>
      </div>
    </main>
  );
}
