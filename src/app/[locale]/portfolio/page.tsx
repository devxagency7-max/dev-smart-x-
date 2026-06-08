"use client";

import { useState, useEffect } from "react";
import { useLocale } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { ArrowRight, ExternalLink } from "lucide-react";
import { getProjects } from "@/lib/data-service";
import { useRealtimeCollection } from "@/lib/useRealtimeCollection";

const FILTERS = [
  { key: "All", en: "All Projects", ar: "جميع المشاريع" },
  { key: "AI Solutions", en: "AI Solutions", ar: "حلول الذكاء الاصطناعي" },
  { key: "Automation", en: "Automation", ar: "الأتمتة" },
  { key: "Web Platforms", en: "Web Platforms", ar: "منصات الويب" },
  { key: "Mobile Apps", en: "Mobile Apps", ar: "تطبيقات الجوال" },
  { key: "ERP & Enterprise", en: "ERP & Enterprise", ar: "أنظمة مؤسسية" },
];

export default function PortfolioPage() {
  const locale = useLocale();
  const isRtl = locale === "ar";
  const router = useRouter();
  const [initialProjects, setInitialProjects] = useState<any[]>([]);
  const [active, setActive] = useState("All");

  useEffect(() => {
    getProjects().then(setInitialProjects);
  }, []);

  const projects = useRealtimeCollection("projects", initialProjects);

  const filtered =
    active === "All" ? projects : projects.filter((p) => p.category === active);

  return (
    <main className="min-h-screen bg-transparent pt-28 pb-24 px-6">
      {/* Background glows */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10">
        <div className="absolute top-1/4 left-1/3 w-[600px] h-[600px] rounded-full bg-brand-blue-electric/8 blur-[120px]" />
        <div className="absolute bottom-1/3 right-0 w-[400px] h-[400px] rounded-full bg-brand-cyan/5 blur-[100px]" />
      </div>

      <div className="max-w-7xl mx-auto flex flex-col gap-12">
        {/* Header */}
        <motion.div
          className="text-center flex flex-col items-center gap-4"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <span className="text-xs font-bold font-syne uppercase tracking-[0.25em] text-brand-cyan">
            {isRtl ? "أعمالنا" : "Our Work"}
          </span>
          <h1 className="text-4xl md:text-6xl font-bold font-syne text-white uppercase tracking-tight">
            {isRtl ? "معرض المشاريع" : "Project Showcase"}
          </h1>
          <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
          <p className="text-white/50 text-lg max-w-2xl leading-relaxed font-dm-sans">
            {isRtl
              ? "استكشف مجموعة من حلولنا المتطورة في مجال الذكاء الاصطناعي والبرمجيات."
              : "Explore our portfolio of intelligent systems, enterprise platforms, and AI-powered solutions built for real business impact."}
          </p>
        </motion.div>

        {/* Filter Bar */}
        <motion.div
          className="flex flex-wrap gap-2 justify-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setActive(f.key)}
              className={`px-5 py-2 rounded-full text-sm font-syne font-bold transition-all duration-300 cursor-pointer ${
                active === f.key
                  ? "bg-brand-blue-electric text-white shadow-[0_0_20px_rgba(47, 111, 228,0.4)]"
                  : "border border-white/10 text-white/50 hover:border-brand-cyan/40 hover:text-brand-cyan"
              }`}
            >
              {isRtl ? f.ar : f.en}
            </button>
          ))}
        </motion.div>

        {/* Grid */}
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((project) => (
              <motion.div
                key={project.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.4 }}
                onClick={() => router.push(`/${locale}/portfolio/${project.id}`)}
                className="group relative rounded-2xl overflow-hidden cursor-pointer border border-white/8 bg-brand-navy/20 hover:border-brand-cyan/30 transition-all duration-300"
                whileHover={{ y: -4 }}
              >
                {/* Image */}
                <div className="relative h-52 bg-gradient-to-br from-brand-navy to-brand-blue-primary/40 overflow-hidden">
                  {project.images?.[0] ? (
                    <img
                      src={project.images[0]}
                      alt={isRtl ? project.title_ar : project.title_en}
                      className="w-full h-full object-cover opacity-60 group-hover:opacity-80 group-hover:scale-105 transition-all duration-500"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-16 h-16 rounded-2xl border border-brand-cyan/20 bg-brand-cyan/5 flex items-center justify-center">
                        <span className="font-syne font-bold text-2xl text-brand-cyan">
                          {(isRtl ? project.title_ar : project.title_en)?.[0]}
                        </span>
                      </div>
                    </div>
                  )}
                  {/* Category badge */}
                  <div className="absolute top-3 left-3 px-3 py-1 rounded-full text-[10px] font-bold font-syne uppercase tracking-wider bg-brand-navy/80 border border-brand-cyan/20 text-brand-cyan backdrop-blur-sm">
                    {project.category}
                  </div>
                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-brand-navy/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <span className="flex items-center gap-2 px-4 py-2 rounded-full bg-brand-blue-electric text-white text-sm font-bold font-syne shadow-[0_0_20px_rgba(47, 111, 228,0.5)]">
                      {isRtl ? "عرض المشروع" : "View Case Study"}
                      <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-syne font-bold text-lg text-white group-hover:text-brand-cyan transition-colors leading-tight">
                      {isRtl ? project.title_ar : project.title_en}
                    </h3>
                    {project.url && (
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-white/20 hover:text-brand-cyan transition-colors shrink-0"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                  <p className="text-white/45 text-sm leading-relaxed font-dm-sans line-clamp-2">
                    {isRtl ? project.description_ar : project.description_en}
                  </p>

                  {/* Client + year */}
                  <div className="flex items-center justify-between pt-3 border-t border-white/5 text-xs text-white/35 font-dm-sans">
                    <span>{project.client}</span>
                    <span className="font-syne font-bold text-brand-cyan/60">{project.year}</span>
                  </div>

                  {/* Tech tags */}
                  {project.technologies?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {project.technologies.slice(0, 4).map((tech: string) => (
                        <span
                          key={tech}
                          className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-white/[0.04] border border-white/8 text-white/40"
                        >
                          {tech}
                        </span>
                      ))}
                      {project.technologies.length > 4 && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-white/[0.04] border border-white/8 text-white/40">
                          +{project.technologies.length - 4}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {filtered.length === 0 && (
            <div className="col-span-3 py-20 text-center text-white/30 font-syne">
              {isRtl ? "لا توجد مشاريع في هذه الفئة بعد." : "No projects in this category yet."}
            </div>
          )}
        </motion.div>
      </div>
    </main>
  );
}
