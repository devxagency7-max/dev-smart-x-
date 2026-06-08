"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { ArrowUpRight, ExternalLink } from "lucide-react";

interface ProjectsSectionProps {
  projects: any[];
}

// Category to icon/color map
const CATEGORY_THEME: Record<string, { color: string; bg: string }> = {
  "AI Solutions": { color: "#00d4ff", bg: "rgba(0,212,255,0.05)" },
  "Automation": { color: "#2d7dd2", bg: "rgba(45,125,210,0.05)" },
  "Web Platforms": { color: "#a78bfa", bg: "rgba(167,139,250,0.05)" },
  "Mobile Apps": { color: "#34d399", bg: "rgba(52,211,153,0.05)" },
  "ERP & Enterprise": { color: "#f59e0b", bg: "rgba(245,158,11,0.05)" },
};

export default function ProjectsSection({ projects }: ProjectsSectionProps) {
  const t = useTranslations("Projects");
  const locale = useLocale();
  const isRtl = locale === "ar";
  const [filter, setFilter] = useState("All");

  const categories = [
    { key: "All", label: t("filterAll") },
    { key: "AI Solutions", label: t("filterAI") },
    { key: "Web Platforms", label: t("filterWeb") },
    { key: "Mobile Apps", label: t("filterMobile") },
    { key: "ERP & Enterprise", label: t("filterERP") },
    { key: "Automation", label: t("filterAutomation") },
  ];

  const filteredProjects =
    filter === "All" ? projects : projects.filter((p) => p.category === filter);

  return (
    <section id="projects" className="relative py-28 px-6 overflow-hidden border-t border-white/5">
      <div className="absolute bottom-1/4 left-0 w-[500px] h-[500px] ambient-light-blue -z-10 opacity-15 pointer-events-none" />
      <div className="absolute top-0 right-1/4 w-[300px] h-[300px] ambient-light-cyan -z-10 opacity-10 pointer-events-none" />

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
            {isRtl ? "أعمالنا المميزة" : "Featured Work"}
          </span>
          <h2 className="text-4xl md:text-6xl font-extrabold font-syne text-white uppercase tracking-tight">
            {t("title")}
          </h2>
          <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
          <p className="text-white/55 text-lg leading-relaxed font-dm-sans">
            {t("subtitle")}
          </p>
        </motion.div>

        {/* Category Filter */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex flex-wrap items-center justify-center gap-2"
        >
          {categories.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setFilter(cat.key)}
              className={`px-4 py-2 rounded-full text-xs font-bold font-syne transition-all duration-300 ${
                filter === cat.key
                  ? "bg-brand-cyan text-brand-navy shadow-[0_0_16px_rgba(0,212,255,0.5)]"
                  : "border border-white/8 bg-white/[0.02] text-white/50 hover:text-white hover:border-white/20"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </motion.div>

        {/* Projects Grid */}
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project) => {
              const theme = CATEGORY_THEME[project.category] ?? { color: "#00d4ff", bg: "rgba(0,212,255,0.05)" };

              return (
                <motion.div
                  key={project.id}
                  layout
                  initial={{ opacity: 0, scale: 0.92, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.92, y: -10 }}
                  transition={{ duration: 0.45, ease: [0.19, 1, 0.22, 1] }}
                  className="glass-panel rounded-3xl overflow-hidden flex flex-col h-full group"
                  whileHover={{ y: -5, transition: { duration: 0.3 } }}
                >
                  {/* Project Visual Cover */}
                  <div
                    className="h-48 relative overflow-hidden flex items-center justify-center border-b border-white/5"
                    style={{ background: theme.bg }}
                  >
                    {project.image ? (
                      <img
                        src={project.image}
                        alt={isRtl ? project.title_ar : project.title_en}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="absolute inset-0 digital-grid opacity-30 group-hover:opacity-50 transition-opacity" />
                    )}

                    {/* Gradient overlay */}
                    <div
                      className="absolute inset-0 bg-gradient-to-br from-background-dark/20 via-transparent to-brand-navy/60 group-hover:opacity-80 transition-opacity duration-500"
                      style={{
                        background: project.image
                          ? `linear-gradient(180deg, transparent 40%, ${theme.bg})`
                          : `linear-gradient(135deg, ${theme.color}08 0%, transparent 50%, ${theme.bg})`,
                      }}
                    />

                    {/* Center logo / icon */}
                    {!project.image && (
                      <div className="relative z-10 flex flex-col items-center gap-3">
                        <motion.div
                          className="w-20 h-20 rounded-2xl border flex items-center justify-center"
                          style={{
                            borderColor: `${theme.color}25`,
                            background: `${theme.color}08`,
                            boxShadow: `0 0 30px ${theme.color}10`,
                          }}
                          whileHover={{ scale: 1.1, rotate: 5 }}
                        >
                          <ArrowUpRight
                            className="w-8 h-8 transition-all duration-300 group-hover:scale-110 group-hover:opacity-100 opacity-60"
                            style={{ color: theme.color }}
                          />
                        </motion.div>
                      </div>
                    )}

                    {/* Category pill */}
                    <span
                      className="absolute top-4 start-4 px-3 py-1 rounded-full border text-[10px] uppercase font-syne font-bold tracking-widest backdrop-blur-md"
                      style={{
                        borderColor: `${theme.color}30`,
                        color: theme.color,
                        background: `${theme.color}10`,
                      }}
                    >
                      {project.category}
                    </span>

                    {/* Year badge */}
                    <span className="absolute top-4 end-4 text-[10px] font-mono text-white/30">
                      {project.year}
                    </span>
                  </div>

                  {/* Card Body */}
                  <div className="p-6 flex flex-col flex-grow gap-4">
                    <div className="flex flex-col gap-1">
                      <span
                        className="text-[10px] font-syne uppercase tracking-widest font-bold"
                        style={{ color: theme.color }}
                      >
                        {project.client}
                      </span>
                      <h3 className="text-base font-bold font-syne text-white group-hover:text-brand-cyan transition-colors leading-tight">
                        {isRtl ? project.title_ar : project.title_en}
                      </h3>
                    </div>

                    <p className="text-xs text-white/45 leading-relaxed font-dm-sans line-clamp-2 flex-grow">
                      {isRtl ? project.description_ar : project.description_en}
                    </p>

                    {/* Tech tags */}
                    <div className="flex flex-wrap gap-1.5">
                      {project.technologies?.slice(0, 4).map((tech: string, i: number) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md bg-white/[0.03] text-white/35 text-[9px] font-mono border border-white/5"
                        >
                          {tech}
                        </span>
                      ))}
                      {(project.technologies?.length ?? 0) > 4 && (
                        <span className="px-2 py-0.5 rounded-md bg-white/[0.03] text-white/25 text-[9px] font-mono border border-white/5">
                          +{project.technologies.length - 4}
                        </span>
                      )}
                    </div>

                    {/* Footer */}
                    <div className="border-t border-white/5 pt-4 flex items-center justify-between">
                      <Link
                        href={`/${locale}/portfolio/${project.id}`}
                        className="flex items-center gap-1.5 text-xs font-bold font-syne transition-colors group/link"
                        style={{ color: theme.color }}
                      >
                        <span>{t("viewProject")}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                      </Link>

                      {project.url && (
                        <a
                          href={project.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg border border-white/5 text-white/25 hover:text-white/60 hover:border-white/15 transition-all"
                        >
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
