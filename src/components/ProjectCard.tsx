"use client";

import Link from "next/link";
import { useLocale } from "next-intl";
import { ArrowUpRight, Lock } from "lucide-react";
import { CATEGORY_LABELS, shotFor, type Project } from "@/content/projects";

// One card for the home grid and the portfolio page.
//  - A desktop screenshot fills the cover.
//  - A phone screenshot stands in the middle of a tinted cover, like a device.
//  - A confidential project shows only the client's brand, never screens.
export default function ProjectCard({ project, wide = false }: { project: Project; wide?: boolean }) {
  const locale = useLocale();
  const isRtl = locale === "ar";
  const L = (b: { en: string; ar: string }) => (isRtl ? b.ar : b.en);

  const phoneCover = project.gallery?.find((g) => g.src === project.cover)?.frame === "phone";
  const accent = project.accent;
  const cover = project.cover ? shotFor(project.cover, locale) : undefined;

  return (
    <Link
      href={`/${locale}/portfolio/${project.id}`}
      className="glass-panel rounded-3xl overflow-hidden flex flex-col h-full group transition-transform duration-300 hover:-translate-y-1"
    >
      {/* Cover */}
      <div
        className={`relative overflow-hidden border-b border-white/5 ${wide ? "h-60 md:h-72" : "h-52"}`}
        style={{ background: `radial-gradient(120% 90% at 50% 0%, ${accent}22, transparent 70%), rgba(255,255,255,0.015)` }}
      >
        {project.confidential || !project.cover ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="absolute inset-0 digital-grid opacity-25" />
            <div
              className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-[2rem] overflow-hidden flex items-center justify-center p-2 shadow-2xl transition-transform duration-500 group-hover:scale-105"
              style={{ background: project.logoBg, boxShadow: `0 0 50px ${accent}33` }}
            >
              <img src={project.clientLogo} alt={L(project.client)} className="w-full h-full object-contain scale-125" loading="lazy" decoding="async" />
            </div>
          </div>
        ) : phoneCover ? (
          <div className="absolute inset-0 flex items-end justify-center">
            <img
              src={cover}
              alt={L(project.title)}
              loading="lazy"
              decoding="async"
              className="relative w-[42%] max-w-[190px] translate-y-[22%] rounded-[1.4rem] border-[5px] border-[#0b0f16] shadow-[0_20px_60px_rgba(0,0,0,0.6)] transition-transform duration-500 group-hover:translate-y-[16%]"
            />
          </div>
        ) : (
          <>
            <img
              src={cover}
              alt={L(project.title)}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#05070b]/70 via-transparent to-transparent" />
          </>
        )}

        <span
          className="absolute top-4 start-4 px-3 py-1 rounded-full border text-[10px] font-syne font-bold tracking-wider backdrop-blur-md"
          style={{ borderColor: `${accent}40`, color: "#fff", background: `${accent}26` }}
        >
          {L(CATEGORY_LABELS[project.category])}
        </span>

        {project.confidential && (
          <span className="absolute top-4 end-4 inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-white/10 bg-black/30 backdrop-blur-md text-[10px] text-white/60">
            <Lock className="w-3 h-3" />
            {isRtl ? "نظام داخلي" : "Private system"}
          </span>
        )}
      </div>

      {/* Body */}
      <div className="p-6 flex flex-col flex-grow gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-lg flex items-center justify-center p-0.5 shrink-0 overflow-hidden" style={{ background: project.logoBg }}>
            <img src={project.clientLogo} alt="" className="w-full h-full object-contain scale-110" loading="lazy" decoding="async" />
          </span>
          <span className="text-[11px] font-syne font-bold tracking-wide text-white/55">
            {L(project.client)} <span className="text-white/25">· {L(project.sector)}</span>
          </span>
        </div>

        <h3 className={`font-bold font-syne text-white group-hover:text-brand-blue-glow transition-colors leading-snug ${wide ? "text-xl" : "text-base"}`}>
          {L(project.title)}
        </h3>

        <p className={`text-white/90 leading-relaxed font-dm-sans ${wide ? "text-lg" : "text-[15px]"}`}>{L(project.hook)}</p>

        <p className={`text-[13px] text-white/50 leading-relaxed font-dm-sans flex-grow ${wide ? "line-clamp-3" : "line-clamp-2"}`}>
          {L(project.summary)}
        </p>

        {project.results && project.results.length > 0 && (
          <div className="flex flex-wrap gap-x-5 gap-y-1">
            {project.results.slice(0, 2).map((r) => (
              <span key={r.value + r.label.en} className="text-[11px] text-white/40">
                <b className="font-syne text-sm" style={{ color: accent }}>{r.value}</b> {L(r.label)}
              </span>
            ))}
          </div>
        )}

        <div className="border-t border-white/5 pt-4 flex items-center justify-between text-xs font-bold font-syne">
          <span className="flex items-center gap-1.5 text-brand-blue-glow">
            {isRtl ? "شوف عملناها إزاي" : "See how we did it"}
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100" />
          </span>
          <span className="text-[10px] font-mono text-white/25 font-normal">{project.tags.slice(0, 2).join(" · ")}</span>
        </div>
      </div>
    </Link>
  );
}
