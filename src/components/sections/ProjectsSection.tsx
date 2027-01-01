"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import ProjectCard from "@/components/ProjectCard";
import { PROJECTS, CATEGORY_LABELS, type ProjectCategory } from "@/content/projects";

const FILTERS: (ProjectCategory | "all")[] = ["all", "web", "mobile", "systems", "automation", "ai"];

export default function ProjectsSection() {
  const locale = useLocale();
  const isRtl = locale === "ar";
  const [filter, setFilter] = useState<ProjectCategory | "all">("all");

  // Only offer filters that have at least one project behind them.
  const filters = FILTERS.filter((f) => f === "all" || PROJECTS.some((p) => p.category === f));
  const shown = filter === "all" ? PROJECTS : PROJECTS.filter((p) => p.category === filter);

  return (
    <section id="projects" className="relative py-28 px-6 overflow-hidden border-t border-white/5">
      <div className="absolute bottom-1/4 left-0 w-[500px] h-[500px] ambient-light-blue -z-10 opacity-15 pointer-events-none" />
      <div className="absolute top-0 right-1/4 w-[300px] h-[300px] ambient-light-cyan -z-10 opacity-10 pointer-events-none" />

      <div className="max-w-7xl mx-auto flex flex-col gap-14">
        <motion.div
          className="text-center max-w-3xl mx-auto flex flex-col items-center gap-4"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <span className="text-base md:text-lg font-bold font-syne uppercase tracking-[0.25em] text-brand-cyan">
            {isRtl ? "شغلنا" : "Our Work"}
          </span>
          <h2 className="section-title">{isRtl ? "مشاريع شغّالة فعلاً" : "Work That's Live"}</h2>
          <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
          <p className="text-white/55 text-lg leading-relaxed font-dm-sans">
            {isRtl
              ? "كل مشروع هنا بدأ بمشكلة كان صاحبها متعوّد عليها. لو لقيت مشكلتك وسطهم، كلّمنا. الأنظمة الداخلية بنعرضها من بره بس، احتراماً لخصوصية أصحابها."
              : "Every project here began with a problem its owner had got used to. If you spot yours, talk to us. Internal systems are described from the outside only, out of respect for their owners."}
          </p>
        </motion.div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {filters.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-4 py-2 rounded-full text-xs font-bold font-syne transition-all duration-300 cursor-pointer ${
                filter === key
                  ? "bg-brand-blue-electric text-white shadow-[0_0_16px_rgba(47,111,228,0.5)]"
                  : "border border-white/10 bg-white/[0.03] backdrop-blur-md text-white/55 hover:text-white hover:border-white/20"
              }`}
            >
              {isRtl ? CATEGORY_LABELS[key].ar : CATEGORY_LABELS[key].en}
            </button>
          ))}
        </div>

        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          <AnimatePresence mode="popLayout">
            {shown.map((project, i) => {
              const wide = filter === "all" && i === 0;
              return (
                <motion.div
                  key={project.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.45, ease: [0.19, 1, 0.22, 1] }}
                  className={wide ? "md:col-span-2" : ""}
                >
                  <ProjectCard project={project} wide={wide} />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
