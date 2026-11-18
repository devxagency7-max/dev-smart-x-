"use client";

import { useRef } from "react";
import { useTranslations, useLocale } from "next-intl";
import { motion, useInView } from "framer-motion";
import { Cpu, Terminal, Database, Cloud, Layers, BrainCircuit, Paintbrush, Zap } from "lucide-react";

export default function TechStackSection() {
  const t = useTranslations("TechStack");
  const locale = useLocale();
  const isRtl = locale === "ar";
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  const techCategories = [
    {
      title: isRtl ? "تطوير المواقع" : "Web Development",
      icon: Terminal,
      color: "#2F6FE4",
      techs: [
        isRtl ? "تطوير الواجهة الأمامية" : "Frontend Development",
        isRtl ? "تطوير الواجهة الخلفية" : "Backend Development",
        isRtl ? "تطوير متكامل" : "Full-Stack Development",
        isRtl ? "تصميم متجاوب" : "Responsive Web Design",
        isRtl ? "توافق المتصفحات" : "Cross-Browser Compatibility",
        "PWA",
        "SPA",
        isRtl ? "تحسين الأداء" : "Web Performance",
        isRtl ? "صيانة المواقع" : "Maintenance & Support",
      ],
    },
    {
      title: isRtl ? "تصميم UI / UX" : "UI / UX Design",
      icon: Paintbrush,
      color: "#a78bfa",
      techs: [
        isRtl ? "تصميم الواجهات" : "UI Design",
        isRtl ? "بحث تجربة المستخدم" : "UX Research",
        isRtl ? "رسم الخطوط" : "UX Wireframing",
        isRtl ? "النماذج الأولية" : "Prototyping",
        isRtl ? "أنظمة التصميم" : "Design Systems",
        isRtl ? "رسم رحلة المستخدم" : "User Journey Mapping",
        isRtl ? "تصميم للجوال أولاً" : "Mobile-First Design",
        "Accessibility (WCAG)",
      ],
    },
    {
      title: isRtl ? "الخوادم والـ APIs" : "Backend & APIs",
      icon: Database,
      color: "#5FA8FF",
      techs: [
        "RESTful APIs",
        "GraphQL APIs",
        isRtl ? "المصادقة والتفويض" : "Auth & Authorization",
        isRtl ? "تصميم قواعد البيانات" : "Database Design",
        isRtl ? "بوابات الدفع" : "Payment Gateways",
        isRtl ? "تكامل APIs خارجية" : "Third-Party API Integration",
        isRtl ? "معمارية Microservices" : "Microservices Architecture",
      ],
    },
    {
      title: isRtl ? "الذكاء الاصطناعي والبيانات" : "AI & Data",
      icon: BrainCircuit,
      color: "#00d4ff",
      techs: [
        isRtl ? "تحليل البيانات" : "Data Analysis",
        isRtl ? "تصور البيانات" : "Data Visualization",
        isRtl ? "نماذج التعلم الآلي" : "Machine Learning",
        isRtl ? "التعلم العميق" : "Deep Learning",
        isRtl ? "التحليلات التنبؤية" : "Predictive Analytics",
        isRtl ? "أنظمة التوصيات" : "Recommendation Systems",
        isRtl ? "أتمتة الذكاء الاصطناعي" : "AI Automation",
        isRtl ? "شات بوت وذكاء اصطناعي" : "Chatbots & AI Assistants",
      ],
    },
    {
      title: isRtl ? "الأتمتة" : "Automation",
      icon: Zap,
      color: "#f59e0b",
      techs: [
        isRtl ? "أتمتة سير العمل" : "Workflow Automation",
        isRtl ? "أتمتة العمليات" : "Business Process Automation",
        isRtl ? "استخراج البيانات" : "Web Scraping",
        isRtl ? "حلول RPA" : "RPA Solutions",
        isRtl ? "أتمتة بلا كود" : "No-Code / Low-Code",
      ],
    },
    {
      title: isRtl ? "السحابة وـ DevOps" : "Cloud & DevOps",
      icon: Cloud,
      color: "#2d7dd2",
      techs: [
        isRtl ? "نشر سحابي" : "Cloud Deployment",
        isRtl ? "إعداد الخوادم" : "Server Configuration",
        "CI / CD Pipelines",
        isRtl ? "Docker والحاويات" : "Docker & Containers",
        isRtl ? "الاستضافة وأسماء النطاق" : "Hosting & Domain Setup",
        isRtl ? "مراقبة الأداء" : "Performance Monitoring",
      ],
    },
  ];

  // Orbital planet nodes data
  const ORBIT_RADIUS = 215;
  const ORBIT_SECONDS = 30;

  const orbitalNodes = [
    { label: isRtl ? "تطوير الويب"     : "Web Dev",    icon: Terminal,     color: "#2F6FE4", angle: 0   },
    { label: isRtl ? "UI / UX"         : "UI / UX",    icon: Paintbrush,   color: "#a78bfa", angle: 60  },
    { label: isRtl ? "الخوادم"         : "Backend",    icon: Database,     color: "#5FA8FF", angle: 120 },
    { label: isRtl ? "الذكاء الاصطناعي" : "AI & Data",  icon: BrainCircuit, color: "#00d4ff", angle: 180 },
    { label: isRtl ? "الأتمتة"         : "Automation", icon: Zap,          color: "#f59e0b", angle: 240 },
    { label: isRtl ? "السحابة"         : "DevOps",     icon: Cloud,        color: "#2d7dd2", angle: 300 },
  ];

  return (
    <section id="tech-stack" className="relative pt-28 pb-16 px-6 overflow-hidden border-t border-white/5">
      <div className="absolute top-1/2 right-0 w-[500px] h-[500px] ambient-light-blue -z-10 opacity-20 pointer-events-none" />
      <div className="absolute top-0 left-1/3 w-[300px] h-[300px] ambient-light-cyan -z-10 opacity-10 pointer-events-none" />

      <div className="max-w-7xl mx-auto flex flex-col gap-16">

        {/* Section Header */}
        <motion.div
          className="text-center max-w-3xl mx-auto flex flex-col items-center gap-4"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <span className="text-base md:text-lg font-bold font-syne uppercase tracking-[0.25em] text-brand-cyan">
            {isRtl ? "أدواتنا التقنية" : "Our Technology"}
          </span>
          <h2 className="section-title">
            {t("title")}
          </h2>
          <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
          <p className="text-white/55 text-lg leading-relaxed font-dm-sans">
            {t("subtitle")}
          </p>
        </motion.div>

        {/* Tech Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" ref={ref}>
          {techCategories.map((cat, i) => {
            const Icon = cat.icon;
            return (
              <motion.div
                key={i}
                className="glass-panel p-7 rounded-3xl flex flex-col gap-5 relative group overflow-hidden"
                initial={{ opacity: 0, y: 30 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: i * 0.12, ease: [0.19, 1, 0.22, 1] }}
                whileHover={{ y: -4, transition: { duration: 0.3 } }}
              >
                {/* Glow orb */}
                <div
                  className="absolute -bottom-16 -right-16 w-36 h-36 rounded-full filter blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{ background: `radial-gradient(circle, ${cat.color}22 0%, transparent 70%)` }}
                />

                {/* Header */}
                <div className="flex items-center gap-3 border-b border-white/5 pb-4">
                  <div
                    className="p-2.5 rounded-xl border transition-all duration-300 group-hover:scale-110"
                    style={{
                      background: `${cat.color}0d`,
                      borderColor: `${cat.color}25`,
                      color: cat.color,
                    }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-syne font-bold text-sm text-white uppercase tracking-wide">
                    {cat.title}
                  </h3>
                </div>

                {/* Tech badges */}
                <div className="flex flex-wrap gap-2">
                  {cat.techs.map((tech, idx) => (
                    <motion.span
                      key={idx}
                      className="px-3 py-1.5 rounded-xl border border-white/5 bg-white/[0.02] text-xs text-white/60 font-dm-sans transition-all duration-200 cursor-default"
                      whileHover={{
                        borderColor: `${cat.color}50`,
                        color: cat.color,
                        backgroundColor: `${cat.color}08`,
                      }}
                    >
                      {tech}
                    </motion.span>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* ── Orbital Tech Ring ──────────────── */}
        <div className="hidden lg:flex items-center justify-center">
          <motion.div
            className="relative"
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.0, ease: [0.19, 1, 0.22, 1] }}
          >
            {/* Outer orbit ring */}
            <div className="w-[520px] h-[520px] relative flex items-center justify-center">
              {/* Ring decoration */}
              <div className="absolute inset-0 rounded-full border border-white/5 animate-spin-slow" />
              <div className="absolute inset-8 rounded-full border border-brand-cyan/8" />
              <div className="absolute inset-[26%] rounded-full border border-dashed border-white/[0.06]" />

              {/* Core AI badge */}
              <div className="relative z-10 w-24 h-24 rounded-full bg-gradient-to-br from-brand-navy to-brand-cyan/20 border border-brand-cyan/30 shadow-[0_0_40px_rgba(0,212,255,0.25)] flex flex-col items-center justify-center gap-1">
                <Cpu className="w-8 h-8 text-brand-cyan" />
                <span className="font-syne font-bold text-[9px] text-brand-cyan tracking-widest uppercase">
                  AI Core
                </span>
              </div>

              {/* Orbiting tech labels.
                  Motion owns the transform of any element it animates, so the
                  rotating arm and the radial offset must live on separate
                  elements — setting `transform` in style alongside an animated
                  `rotate` loses the offset and collapses every node onto the
                  centre. One shared duration keeps the six evenly spaced. */}
              {orbitalNodes.map((node, i) => {
                const NodeIcon = node.icon;
                return (
                <motion.div
                  key={i}
                  className="absolute left-1/2 top-1/2 w-0 h-0"
                  animate={{ rotate: [node.angle, node.angle + 360] }}
                  transition={{ duration: ORBIT_SECONDS, repeat: Infinity, ease: "linear" }}
                >
                  {/* Spoke: core → node. Shares the arm, so it always points
                      at its own label. */}
                  <div
                    className="absolute top-0 left-0 h-px origin-left -translate-y-1/2 pointer-events-none"
                    style={{
                      width: `${ORBIT_RADIUS}px`,
                      background: `linear-gradient(90deg, ${node.color}00 0%, ${node.color}22 45%, ${node.color}55 100%)`,
                    }}
                  />

                  {/* Data packet running core → node along the spoke. */}
                  <span
                    className="orbit-pulse"
                    style={{
                      background: node.color,
                      boxShadow: `0 0 10px ${node.color}`,
                      ["--pulse-distance" as string]: `${ORBIT_RADIUS}px`,
                      ["--pulse-delay" as string]: `${i * 0.5}s`,
                    }}
                  />

                  {/* Plain element — Motion never touches this transform. */}
                  <div style={{ transform: `translate(${ORBIT_RADIUS}px, -50%)` }}>
                    <motion.div
                      className="flex flex-col items-center gap-2"
                      whileHover={{ scale: 1.12 }}
                      animate={{ rotate: [-node.angle, -node.angle - 360] }}
                      transition={{ duration: ORBIT_SECONDS, repeat: Infinity, ease: "linear" }}
                    >
                      <span
                        className="flex items-center justify-center w-16 h-16 rounded-2xl border backdrop-blur-md"
                        style={{
                          borderColor: `${node.color}45`,
                          background: `${node.color}12`,
                          color: node.color,
                          boxShadow: `0 0 22px ${node.color}2e`,
                        }}
                      >
                        <NodeIcon className="w-7 h-7" />
                      </span>
                      <span
                        className="px-2.5 py-1 rounded-full border text-[11px] font-mono font-bold backdrop-blur-md whitespace-nowrap"
                        style={{
                          borderColor: `${node.color}33`,
                          color: node.color,
                          background: "rgba(3,5,8,0.55)",
                        }}
                      >
                        {node.label}
                      </span>
                    </motion.div>
                  </div>
                </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>

      </div>
    </section>
  );
}
