"use client";

import React, { useMemo, useState } from "react";
import { useLocale } from "next-intl";
import { X, ExternalLink, MessageCircle, Building2, MapPin, Users, TrendingUp, Calendar, Layers, Sparkles, Cpu, Clock, ChevronDown, Globe } from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
//  DevSmartX — Client Network
//
//  A 3D carousel: client cards sit on the face of a slowly rotating cylinder.
//  Pure CSS transforms (preserve-3d + rotateY), so the compositor drives it and
//  the main thread stays free — no canvas, no rAF loop, no orbital maths.
//
//  Replaces the previous "AI Universe" canvas, which padded a handful of real
//  clients across 15 orbit slots by repeating them. Here each client appears
//  exactly once; the ring sizes itself to however many there actually are.
// ─────────────────────────────────────────────────────────────────────────────

interface ClientDef {
  id: string;
  name: string;
  industry: string;
  color: string;
  r: number;             // base planet radius (px)
  img?: string;          // path to logo / project image
  location: string;
  since: string;
  tagline_en: string;
  tagline_ar: string;
  employees?: string;
  growth?: string;
  link?: string;
  project_en?: string;   // what we specifically built for this client
  project_ar?: string;
  // ── Rich CMS-driven case-study fields (all optional / dynamic) ──────────
  description_en?: string;
  description_ar?: string;
  projectOverview_en?: string;
  projectOverview_ar?: string;
  projectStart?: string;
  projectEnd?: string;
  services_en?: string[];
  services_ar?: string[];
  technologies?: string[];
  satisfaction?: string;
  website?: string;
  projectJourney_en?: string;
  projectJourney_ar?: string;
}

// ── Modal component ───────────────────────────────────────────────────────────
function ClientModal({ client, onClose, locale }: { client: ClientDef; onClose: () => void; locale: string }) {
  const isRtl = locale === "ar";
  const [journeyOpen, setJourneyOpen] = useState(false);

  const journey = isRtl ? (client.projectJourney_ar || client.projectJourney_en) : (client.projectJourney_en || client.projectJourney_ar);
  const overview = isRtl ? (client.projectOverview_ar || client.projectOverview_en) : (client.projectOverview_en || client.projectOverview_ar);
  const services = (isRtl ? client.services_ar : client.services_en) ?? [];
  const technologies = client.technologies ?? [];

  const fmtDate = (d?: string) => {
    if (!d) return null;
    const dt = new Date(d);
    if (isNaN(dt.getTime())) return d;
    return dt.toLocaleDateString(isRtl ? "ar-EG" : "en-US", { year: "numeric", month: "short" });
  };
  const duration = (() => {
    if (!client.projectStart) return null;
    const start = new Date(client.projectStart);
    const end = client.projectEnd ? new Date(client.projectEnd) : new Date();
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return null;
    const months = Math.max(1, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 30)));
    return isRtl ? `${months} شهر` : `${months} mo${months > 1 ? "s" : ""}`;
  })();

  const infoItems = [
    { icon: <Calendar className="w-4 h-4" />, label: isRtl ? "بدء المشروع" : "Project Started", val: fmtDate(client.projectStart) },
    { icon: <Layers className="w-4 h-4" />, label: isRtl ? "الخدمات المقدمة" : "Services Delivered", val: services.length ? services.join(" · ") : null },
    { icon: <Sparkles className="w-4 h-4" />, label: isRtl ? "حلول الذكاء الاصطناعي" : "AI Solutions Implemented", val: client.industry ? (isRtl ? "مدمجة ضمن الحل" : "Integrated into the solution") : null },
    { icon: <Cpu className="w-4 h-4" />, label: isRtl ? "التقنيات المستخدمة" : "Technologies Used", val: technologies.length ? technologies.join(" · ") : null },
    { icon: <Clock className="w-4 h-4" />, label: isRtl ? "مدة المشروع" : "Project Duration", val: duration },
  ].filter(i => i.val);

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4"
      style={{ background: "rgba(2,5,10,0.75)", backdropFilter: "blur(12px)" }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="relative w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-2xl"
        style={{
          background: "linear-gradient(135deg, rgba(11,31,58,0.97) 0%, rgba(2,5,10,0.99) 100%)",
          border: `1px solid ${client.color}55`,
          boxShadow: `0 0 60px ${client.color}22, 0 24px 80px rgba(0,0,0,0.7)`,
          animation: "modal-in 0.35s cubic-bezier(0.34,1.56,0.64,1) forwards",
        }}
      >
        {/* Top accent bar */}
        <div className="h-1 w-full sticky top-0 z-10" style={{ background: `linear-gradient(90deg, transparent, ${client.color}, transparent)` }} />

        {/* Header */}
        <div className="flex items-start justify-between p-6 pb-4">
          <div className="flex items-center gap-4">
            {/* Planet orb preview — ~50% larger, perfectly circular */}
            <div
              className="w-28 h-28 sm:w-32 sm:h-32 rounded-full flex-shrink-0 flex items-center justify-center text-white font-bold text-lg"
              style={{
                background: `radial-gradient(circle at 35% 35%, ${client.color}cc, ${client.color}44)`,
                boxShadow: `0 0 30px ${client.color}66`,
                border: `1px solid ${client.color}88`,
                overflow: "hidden",
              }}
            >
              {client.img ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={client.img} alt={client.name} className="w-full h-full object-cover rounded-full" />
              ) : (
                <span style={{ fontSize: "0.85rem", fontFamily: "Syne" }}>{client.name.slice(0, 2)}</span>
              )}
            </div>
            <div>
              <h3 className="font-syne font-black text-xl text-white leading-tight">{client.name}</h3>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span
                  className="text-[10px] font-bold font-syne uppercase tracking-wider px-2 py-0.5 rounded-full"
                  style={{ color: client.color, background: client.color + "18", border: `1px solid ${client.color}30` }}
                >
                  {client.industry}
                </span>
                <span className="text-white/30 text-xs flex items-center gap-1">
                  <MapPin className="w-3 h-3" />{client.location}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-white/30 hover:text-white hover:bg-white/5 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Short description */}
        <div className="px-6 pb-5">
          <p className="text-white/60 text-sm leading-relaxed font-dm-sans">
            {isRtl ? client.tagline_ar : client.tagline_en}
          </p>
        </div>

        {/* Information block — Project Started, Services, AI, Tech, Duration */}
        {infoItems.length > 0 && (
          <div className="mx-6 mb-5 rounded-xl divide-y divide-white/[0.06] overflow-hidden" style={{ border: "1px solid rgba(255,255,255,0.06)" }}>
            {infoItems.map((it, i) => (
              <div key={i} className="flex items-start gap-3 px-4 py-2.5 bg-white/[0.02]">
                <span style={{ color: client.color }} className="opacity-80 mt-0.5">{it.icon}</span>
                <div className="min-w-0">
                  <span className="text-white/35 text-[10px] font-dm-sans uppercase tracking-wider">{it.label}</span>
                  <p className="text-white/75 text-xs font-dm-sans truncate">{it.val}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Project overview */}
        {overview && (
          <div
            className="mx-6 mb-5 p-4 rounded-xl"
            style={{ background: client.color + "0c", border: `1px solid ${client.color}26` }}
          >
            <span className="text-[10px] font-bold font-syne uppercase tracking-wider" style={{ color: client.color }}>
              {isRtl ? "نظرة عامة على المشروع" : "Project Overview"}
            </span>
            <p className="text-white/70 text-sm leading-relaxed font-dm-sans mt-1.5">{overview}</p>
          </div>
        )}

        {/* Technologies showcase */}
        {technologies.length > 0 && (
          <div className="mx-6 mb-5">
            <span className="text-[10px] font-bold font-syne uppercase tracking-wider text-white/35">
              {isRtl ? "التقنيات المستخدمة" : "Technologies"}
            </span>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {technologies.map((t, i) => (
                <span
                  key={i}
                  className="text-[11px] font-dm-sans font-semibold px-2.5 py-1 rounded-full text-white/70 transition-all duration-300 hover:scale-105 hover:text-white cursor-default"
                  style={{ background: client.color + "14", border: `1px solid ${client.color}30` }}
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Project Journey — expandable */}
        {journey && (
          <div className="mx-6 mb-5 rounded-xl overflow-hidden" style={{ border: `1px solid ${client.color}26` }}>
            <button
              onClick={() => setJourneyOpen(o => !o)}
              className="w-full flex items-center justify-between px-4 py-3 text-start"
              style={{ background: client.color + "0c" }}
            >
              <span className="text-[10px] font-bold font-syne uppercase tracking-wider" style={{ color: client.color }}>
                {isRtl ? "رحلة المشروع" : "Project Journey"}
              </span>
              <ChevronDown className={`w-4 h-4 text-white/40 transition-transform duration-300 ${journeyOpen ? "rotate-180" : ""}`} />
            </button>
            {journeyOpen && (
              <p className="text-white/70 text-sm leading-relaxed font-dm-sans p-4 pt-3 whitespace-pre-line">
                {journey}
              </p>
            )}
          </div>
        )}

        {/* Stats row */}
        <div className="mx-6 mb-5 grid grid-cols-2 sm:grid-cols-4 rounded-xl overflow-hidden" style={{ border: "1px solid rgba(255,255,255,0.06)" }}>
          {[
            { icon: <Building2 className="w-3.5 h-3.5" />, label: isRtl ? "منذ"          : "Since",      val: client.since },
            { icon: <Users     className="w-3.5 h-3.5" />, label: isRtl ? "الموظفون"     : "Team Size",  val: client.employees ?? "—" },
            { icon: <TrendingUp className="w-3.5 h-3.5"/>, label: isRtl ? "نمو الأعمال"  : "Biz Growth", val: client.growth  ?? "—" },
            { icon: <Sparkles   className="w-3.5 h-3.5"/>, label: isRtl ? "رضا العميل"   : "Satisfaction", val: client.satisfaction ?? "—" },
          ].map((s, i) => (
            <div key={i} className="flex flex-col items-center gap-1 py-4 bg-white/[0.025]">
              <span style={{ color: client.color }} className="opacity-70">{s.icon}</span>
              <span className="font-syne font-black text-base text-white">{s.val}</span>
              <span className="text-white/35 text-[10px] font-dm-sans">{s.label}</span>
            </div>
          ))}
        </div>

        {/* Actions — context-aware: hide unavailable */}
        <div className="flex flex-wrap gap-3 px-6 pb-6">
          <a
            href={`/${locale}/portfolio`}
            className="flex-1 min-w-[140px] flex items-center justify-center gap-2 py-3 rounded-xl font-syne font-bold text-sm text-white transition-all duration-300"
            style={{
              background: `linear-gradient(135deg, ${client.color}33, ${client.color}18)`,
              border: `1px solid ${client.color}44`,
            }}
            onMouseEnter={e => (e.currentTarget.style.background = `linear-gradient(135deg, ${client.color}55, ${client.color}33)`)}
            onMouseLeave={e => (e.currentTarget.style.background = `linear-gradient(135deg, ${client.color}33, ${client.color}18)`)}
          >
            <ExternalLink className="w-4 h-4" />
            {isRtl ? "عرض المشروع" : "View Project"}
          </a>
          {(client.website || client.link) && (
            <a
              href={client.website || client.link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-w-[140px] flex items-center justify-center gap-2 py-3 rounded-xl font-syne font-bold text-sm text-white transition-all duration-300"
              style={{
                background: `linear-gradient(135deg, ${client.color}33, ${client.color}18)`,
                border: `1px solid ${client.color}44`,
              }}
              onMouseEnter={e => (e.currentTarget.style.background = `linear-gradient(135deg, ${client.color}55, ${client.color}33)`)}
              onMouseLeave={e => (e.currentTarget.style.background = `linear-gradient(135deg, ${client.color}33, ${client.color}18)`)}
            >
              <Globe className="w-4 h-4" />
              {isRtl ? "زيارة الموقع" : "Visit Website"}
            </a>
          )}
          <a
            href={`/${locale}/contact`}
            className="flex-1 min-w-[140px] flex items-center justify-center gap-2 py-3 rounded-xl font-syne font-bold text-sm transition-all duration-300"
            style={{
              background: client.color,
              color: "#02050A",
              boxShadow: `0 0 20px ${client.color}44`,
            }}
            onMouseEnter={e => (e.currentTarget.style.boxShadow = `0 0 35px ${client.color}77`)}
            onMouseLeave={e => (e.currentTarget.style.boxShadow = `0 0 20px ${client.color}44`)}
          >
            <MessageCircle className="w-4 h-4" />
            {isRtl ? "تواصل معنا" : "Contact Us"}
          </a>
        </div>
      </div>

      <style>{`
        @keyframes modal-in {
          from { opacity: 0; transform: scale(0.88) translateY(20px); }
          to   { opacity: 1; transform: scale(1)    translateY(0);    }
        }
      `}</style>
    </div>
  );
}

// ── Main Section ──────────────────────────────────────────────────────────────
interface LiveClient {
  id: string; name: string; logo?: string; active?: boolean;
  industry?: string; location?: string; since?: string;
  tagline_en?: string; tagline_ar?: string;
  employees?: string; growth?: string; satisfaction?: string;
  website?: string;
  description_en?: string; description_ar?: string;
  projectOverview_en?: string; projectOverview_ar?: string;
  projectStart?: string; projectEnd?: string;
  services_en?: string[] | string; services_ar?: string[] | string;
  technologies?: string[] | string;
  projectJourney_en?: string; projectJourney_ar?: string;
}

const PALETTE = ["#2F6FE4", "#5FA8FF", "#4fa3e0", "#3388ff"];

const toList = (v?: string[] | string) =>
  Array.isArray(v) ? v.filter(Boolean) : (v ?? "").split(",").map(s => s.trim()).filter(Boolean);

function liveToClientDef(live: LiveClient, i: number): ClientDef {
  return {
    id: live.id,
    name: live.name,
    industry: live.industry || "",
    color: PALETTE[i % PALETTE.length],
    r: 0,
    img: live.logo || undefined,
    location: live.location || "",
    since: live.since || "",
    tagline_en: live.tagline_en || live.description_en || "",
    tagline_ar: live.tagline_ar || live.description_ar || "",
    employees: live.employees,
    growth: live.growth,
    link: live.website,
    description_en: live.description_en,
    description_ar: live.description_ar,
    projectOverview_en: live.projectOverview_en,
    projectOverview_ar: live.projectOverview_ar,
    projectStart: live.projectStart,
    projectEnd: live.projectEnd,
    services_en: toList(live.services_en),
    services_ar: toList(live.services_ar),
    technologies: toList(live.technologies),
    satisfaction: live.satisfaction,
    website: live.website,
    projectJourney_en: live.projectJourney_en,
    projectJourney_ar: live.projectJourney_ar,
  };
}

export default function ClientShowcaseSection({ clients }: { clients?: LiveClient[] }) {
  const locale = useLocale();
  const isRtl = locale === "ar";
  const [selected, setSelected] = useState<ClientDef | null>(null);

  // Each active client appears exactly once — no slot padding.
  const roster = useMemo(
    () => (clients ?? [])
      .filter(c => c.active !== false && c.name?.trim())
      .map(liveToClientDef),
    [clients]
  );

  if (!roster.length) return null;

  // Radius grows with the roster so cards never overlap on the ring.
  const count = roster.length;
  const radius = Math.round(Math.max(300, (190 * count) / (2 * Math.PI)));
  const step = 360 / count;

  return (
    <section id="clients" className="relative py-28 overflow-hidden border-t border-white/5">
      {/* Header */}
      <div className="relative z-10 px-6 text-center flex flex-col items-center gap-4">
        <span className="text-base md:text-lg font-bold font-syne uppercase tracking-[0.28em] text-brand-cyan">
          {isRtl ? "شبكة العملاء" : "Client Network"}
        </span>
        <h2 className="section-title">
          {isRtl ? (<>موثوق من <span style={{ color: "#2F6FE4" }}>شركات رائدة</span></>) : (<>Trusted By <span style={{ color: "#2F6FE4" }}>Visionary</span> Companies</>)}
        </h2>
        <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
        <p className="text-white/50 text-base max-w-xl leading-relaxed font-dm-sans">
          {isRtl ? "اضغط على أي عميل لعرض تفاصيل المشروع." : "Select any client to open the project details."}
        </p>
      </div>

      {/* Rotating ring */}
      <div className="client-ring-stage" style={{ ["--ring-count" as string]: count }}>
        <div className="client-ring" style={{ ["--ring-radius" as string]: `${radius}px` }}>
          {roster.map((c, i) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelected(c)}
              className="client-card"
              style={{ ["--card-angle" as string]: `${i * step}deg` }}
              aria-label={c.name}
            >
              {/* Billboard wrapper: counter-rotates the ring so the face always
                  points at the viewer instead of turning away mid-orbit. */}
              <span className="client-card-inner">
                <span className="client-card-face">
                  <span className="client-card-logo">
                    {c.img
                      ? <img src={c.img} alt="" draggable={false} />
                      : <Building2 className="w-7 h-7 text-brand-blue-glow" />}
                  </span>
                  <span className="client-card-name">{c.name}</span>
                  {c.industry && <span className="client-card-industry">{c.industry}</span>}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>

      {selected && (
        <ClientModal client={selected} onClose={() => setSelected(null)} locale={locale} />
      )}
    </section>
  );
}
