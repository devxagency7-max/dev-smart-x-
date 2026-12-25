"use client";

import { useTranslations, useLocale } from "next-intl";
import { motion } from "framer-motion";
import { Globe, Smartphone, LayoutDashboard, Workflow, FileSearch, ScanEye, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { SERVICES, type Service } from "@/content/services";
import { getProject } from "@/content/projects";

const ICONS: Record<Service["icon"], typeof Globe> = {
  Globe, Smartphone, LayoutDashboard, Workflow, FileSearch, ScanEye,
};

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.19, 1, 0.22, 1] as const } },
};

export default function SolutionsSection() {
  const t = useTranslations("Solutions");
  const locale = useLocale();
  const isRtl = locale === "ar";

  return (
    <section id="solutions" className="relative py-28 px-6 overflow-hidden border-t border-white/5">
      {/* Ambient background glows */}
      <div className="absolute top-1/4 right-0 w-[500px] h-[500px] ambient-light-cyan -z-10 opacity-20 pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] ambient-light-blue -z-10 opacity-15 pointer-events-none" />

      <div className="max-w-7xl mx-auto flex flex-col gap-20">

        {/* Section Header */}
        <motion.div
          className="text-center max-w-3xl mx-auto flex flex-col items-center gap-4"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <span className="text-base md:text-lg font-bold font-syne uppercase tracking-[0.25em] text-brand-cyan">
            {locale === "ar" ? "خدماتنا" : "Services"}
          </span>
          <h2 className="section-title">
            {t("title")}
          </h2>
          <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
          <p className="text-white/55 text-lg leading-relaxed font-dm-sans">
            {t("subtitle")}
          </p>
        </motion.div>

        {/* Services Grid */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
        >
          {SERVICES.map((service, index) => { const Icon = ICONS[service.icon]; return (
            <motion.div
              key={service.id}
              variants={cardVariants}
              className="group relative glass-panel p-8 rounded-2xl flex flex-col gap-6 cursor-default overflow-hidden"
              whileHover={{ y: -4, transition: { duration: 0.3 } }}
            >
              {/* Animated border highlight on hover */}
              <div className="absolute inset-0 rounded-2xl border border-brand-cyan/0 group-hover:border-brand-cyan/20 transition-colors duration-500 pointer-events-none" />

              {/* Top-right corner accent */}
              <div className="absolute top-0 right-0 w-12 h-12 border-t-2 border-r-2 border-brand-cyan/0 group-hover:border-brand-cyan/35 transition-all duration-500 rounded-tr-2xl pointer-events-none" />

              {/* Bottom-left corner accent */}
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b border-l border-brand-cyan/0 group-hover:border-brand-cyan/20 transition-all duration-500 rounded-bl-2xl pointer-events-none" />

              {/* Background glow */}
              <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-brand-cyan/0 group-hover:bg-brand-cyan/5 rounded-full filter blur-2xl transition-all duration-500 pointer-events-none" />

              {/* Service number */}
              <span className="absolute top-6 right-6 font-mono text-[10px] text-white/15 font-bold">
                {String(index + 1).padStart(2, "0")}
              </span>

              {/* Icon */}
              <div className="p-4 rounded-xl bg-brand-cyan/5 border border-brand-cyan/15 text-brand-cyan w-fit group-hover:bg-brand-cyan group-hover:text-brand-navy group-hover:border-brand-cyan group-hover:shadow-[0_0_20px_rgba(0,212,255,0.4)] transition-all duration-300">
                <Icon className="w-6 h-6" />
              </div>

              {/* Title & Description */}
              <div className="flex flex-col gap-3">
                <h3 className="font-syne font-bold text-xl text-white group-hover:text-brand-cyan transition-colors duration-300 leading-tight">
                  {isRtl ? service.title.ar : service.title.en}
                </h3>
                <p className="text-sm text-white/55 leading-relaxed font-dm-sans">
                  {isRtl ? service.description.ar : service.description.en}
                </p>
              </div>

              {/* Feature list */}
              <ul className="flex flex-col gap-2 border-t border-white/5 pt-5 mt-auto font-dm-sans text-xs text-white/45">
                {(isRtl ? service.features.ar : service.features.en).map(
                  (feat: string, i: number) => (
                    <li key={i} className="flex items-center gap-2.5 group-hover:text-white/60 transition-colors">
                      <span className="w-1 h-1 rounded-full bg-brand-cyan shrink-0 group-hover:shadow-[0_0_6px_#00d4ff] transition-all" />
                      <span>{feat}</span>
                    </li>
                  )
                )}
              </ul>

              {/* Where this was done for real */}
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-dm-sans">
                <span className="text-white/30">{isRtl ? "اتعمل لـ:" : "Built for:"}</span>
                {service.proof.map((id) => {
                  const p = getProject(id);
                  if (!p) return null;
                  return (
                    <Link
                      key={id}
                      href={`/${locale}/portfolio/${id}`}
                      className="relative z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-white/10 bg-white/[0.03] text-white/60 hover:text-brand-blue-glow hover:border-brand-blue-electric/40 transition-colors"
                    >
                      {isRtl ? p.client.ar : p.client.en}
                      <ArrowUpRight className="w-3 h-3 rtl:-scale-x-100" />
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          ); })}
        </motion.div>
      </div>
    </section>
  );
}
