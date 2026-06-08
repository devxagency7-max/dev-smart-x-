"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { useLocale } from "next-intl";
import { X, ExternalLink, MessageCircle, Building2, MapPin, Users, TrendingUp, Calendar, Layers, Sparkles, Cpu, Clock, ChevronDown, Globe } from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
//  DevSmartX  —  AI Universe  (Canvas · 3D orbital mechanics)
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

const CLIENTS: ClientDef[] = [
  {
    id: "nilebank",      name: "NileBank Digital",   industry: "Finance",       color: "#2F6FE4", r: 47,
    location: "Cairo, EG",    since: "2023",
    tagline_en: "Next-gen digital banking platform powered by AI fraud detection and smart credit scoring.",
    tagline_ar: "منصة بنكية رقمية من الجيل القادم مدعومة بالذكاء الاصطناعي لاكتشاف الاحتيال والتسجيل الائتماني.",
    employees: "240+", growth: "+180%",
  },
  {
    id: "techvision",    name: "TechVision Corp",    industry: "Technology",    color: "#5FA8FF", r: 39,
    location: "Dubai, UAE",   since: "2022",
    tagline_en: "AI-driven enterprise automation suite reducing operational costs by 60% across 12 verticals.",
    tagline_ar: "مجموعة أتمتة المؤسسات المدعومة بالذكاء الاصطناعي تخفض التكاليف التشغيلية بنسبة 60٪.",
    employees: "1,200+", growth: "+220%",
  },
  {
    id: "alnoor",        name: "Al-Noor Medical",    industry: "Healthcare",    color: "#4fa3e0", r: 44,
    location: "Alexandria, EG", since: "2023",
    tagline_en: "Hospital management ERP with AI diagnostic assistance and automated patient scheduling.",
    tagline_ar: "نظام إدارة مستشفيات ERP مع مساعدة تشخيصية بالذكاء الاصطناعي وجدولة آلية للمرضى.",
    employees: "850+", growth: "+95%",
  },
  {
    id: "edufuture",     name: "EduFuture Academy",  industry: "Education",     color: "#2F6FE4", r: 36,
    location: "Cairo, EG",    since: "2024",
    tagline_en: "Personalised AI tutoring platform serving 50,000+ students across Egypt and KSA.",
    tagline_ar: "منصة تعليمية بالذكاء الاصطناعي تخدم أكثر من 50,000 طالب في مصر والمملكة العربية السعودية.",
    employees: "120+", growth: "+340%",
  },
  {
    id: "fasttrack",     name: "FastTrack Logistics", industry: "Logistics",    color: "#5FA8FF", r: 42,
    location: "Cairo, EG",    since: "2023",
    tagline_en: "Real-time fleet intelligence and route optimisation cutting delivery time by 38%.",
    tagline_ar: "ذكاء الأسطول في الوقت الفعلي وتحسين المسار يقلل وقت التسليم بنسبة 38٪.",
    employees: "310+", growth: "+165%",
  },
  {
    id: "retailx",       name: "RetailX Egypt",      industry: "Retail",        color: "#3388ff", r: 34,
    location: "Cairo, EG",    since: "2024",
    tagline_en: "Omnichannel retail OS with AI demand forecasting and smart inventory management.",
    tagline_ar: "نظام تشغيل تجزئة متعدد القنوات مع توقع الطلب بالذكاء الاصطناعي وإدارة ذكية للمخزون.",
    employees: "90+", growth: "+280%",
  },
  {
    id: "govtech",       name: "GovTech Solutions",  industry: "Government",    color: "#2F6FE4", r: 49,
    location: "Riyadh, KSA",  since: "2022",
    tagline_en: "Smart city management platform processing 2M+ citizen requests monthly with AI triage.",
    tagline_ar: "منصة إدارة المدن الذكية تعالج أكثر من 2 مليون طلب مواطن شهرياً بفرز الذكاء الاصطناعي.",
    employees: "2,000+", growth: "+110%",
  },
  {
    id: "manubot",       name: "ManuBot Factory",    industry: "Industrial",    color: "#5FA8FF", r: 38,
    location: "Port Said, EG", since: "2023",
    tagline_en: "Industrial IoT & computer vision quality control reducing defect rate to under 0.3%.",
    tagline_ar: "التحكم في الجودة بـ IoT الصناعي ورؤية الحاسوب يخفض معدل العيوب إلى أقل من 0.3٪.",
    employees: "560+", growth: "+88%",
  },
  {
    id: "lexai",         name: "LexAI Legal",        industry: "Legal",         color: "#4fa3e0", r: 35,
    location: "Cairo, EG",    since: "2024",
    tagline_en: "AI legal document analysis platform reducing contract review time from days to minutes.",
    tagline_ar: "منصة تحليل المستندات القانونية بالذكاء الاصطناعي تختصر وقت مراجعة العقود من أيام إلى دقائق.",
    employees: "45+", growth: "+420%",
  },
  {
    id: "hiremax",       name: "HireMax HR",         industry: "Human Res.",    color: "#2F6FE4", r: 32,
    location: "Cairo, EG",    since: "2024",
    tagline_en: "AI-powered recruitment engine screening 10,000+ CVs daily with semantic matching.",
    tagline_ar: "محرك توظيف مدعوم بالذكاء الاصطناعي يفرز أكثر من 10,000 سيرة ذاتية يومياً بالمطابقة الدلالية.",
    employees: "80+", growth: "+310%",
  },
  {
    id: "shieldnet",     name: "ShieldNet Sec.",     industry: "Cybersecurity", color: "#5FA8FF", r: 40,
    location: "Dubai, UAE",   since: "2023",
    tagline_en: "Real-time threat intelligence platform monitoring 500M+ network events per day.",
    tagline_ar: "منصة استخبارات التهديدات في الوقت الفعلي ترصد أكثر من 500 مليون حدث شبكي يومياً.",
    employees: "180+", growth: "+195%",
  },
  {
    id: "globalreach",   name: "GlobalReach Media",  industry: "Media",         color: "#3388ff", r: 36,
    location: "Dubai, UAE",   since: "2023",
    tagline_en: "AI content personalisation engine boosting user engagement by 4× across OTT platforms.",
    tagline_ar: "محرك تخصيص المحتوى بالذكاء الاصطناعي يرفع تفاعل المستخدمين 4× عبر منصات البث.",
    employees: "320+", growth: "+145%",
  },
];

// ── Orbital elements ──────────────────────────────────────────────────────────
interface OrbitDef { a: number; e: number; inc: number; lan: number; dir: number; spd: number; n: number; }
const ORBITS: OrbitDef[] = [
  { a: 145, e: 0.13, inc: 0.20, lan: 0.00, dir:  1, spd: 0.00048, n: 3 },
  { a: 238, e: 0.21, inc: 0.31, lan: 0.88, dir: -1, spd: 0.00029, n: 4 },
  { a: 335, e: 0.11, inc: 0.17, lan: 1.78, dir:  1, spd: 0.00017, n: 5 },
];

const PERSP = 950;
function orbPos(o: OrbitDef, θ: number): [number, number, number] {
  const r = (o.a * (1 - o.e * o.e)) / (1 + o.e * Math.cos(θ));
  const xO = r * Math.cos(θ), yO = r * Math.sin(θ);
  const cI = Math.cos(o.inc), sI = Math.sin(o.inc), cL = Math.cos(o.lan), sL = Math.sin(o.lan);
  return [xO * cL - yO * cI * sL, xO * sL + yO * cI * cL, yO * sI];
}
function proj(x3: number, y3: number, z3: number, tilt: number): [number, number, number] {
  const cT = Math.cos(tilt), sT = Math.sin(tilt);
  const yp = y3 * cT - z3 * sT, zp = y3 * sT + z3 * cT;
  const s = PERSP / (PERSP + zp);
  return [x3 * s, yp * s, s];
}

interface Planet { ci: number; oi: number; li: number; phase: number; sx: number; sy: number; sz: number; sc: number; }
function makePlanets(): Planet[] {
  const out: Planet[] = [];
  let g = 0;
  ORBITS.forEach((orb, oi) => {
    for (let li = 0; li < orb.n; li++) {
      out.push({ ci: g++, oi, li, phase: (li / orb.n) * Math.PI * 2 + (Math.random() - 0.5) * 0.5, sx: 0, sy: 0, sz: 0, sc: 1 });
    }
  });
  return out;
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

const PLANET_SLOTS = ORBITS.reduce((sum, o) => sum + o.n, 0);
const PALETTE = ["#2F6FE4", "#5FA8FF", "#4fa3e0", "#3388ff"];

const toList = (v?: string[] | string) =>
  Array.isArray(v) ? v.filter(Boolean) : (v ?? "").split(",").map(s => s.trim()).filter(Boolean);

// Build a ClientDef from live CMS data, reusing a CLIENTS entry's visual params (color/size)
// when available so the orbit keeps its rich look, otherwise falling back to defaults.
function liveToClientDef(live: LiveClient, slotIndex: number): ClientDef {
  const base = CLIENTS[slotIndex % CLIENTS.length];
  return {
    id: live.id,
    name: live.name,
    industry: live.industry || base.industry,
    color: PALETTE[slotIndex % PALETTE.length],
    r: base.r,
    img: live.logo || undefined,
    location: live.location || base.location,
    since: live.since || base.since,
    tagline_en: live.tagline_en || live.description_en || base.tagline_en,
    tagline_ar: live.tagline_ar || live.description_ar || base.tagline_ar,
    employees: live.employees || base.employees,
    growth: live.growth || base.growth,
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
  const locale  = useLocale();
  const isRtl   = locale === "ar";
  const wrapRef = useRef<HTMLDivElement>(null);
  const cvRef   = useRef<HTMLCanvasElement>(null);
  const [selected, setSelected] = useState<ClientDef | null>(null);
  const selectedRef = useRef<ClientDef | null>(null);

  // Drive the showcase from live CMS clients (Firestore/R2) when available, filling all
  // orbit slots by cycling through them; otherwise fall back to the demo CLIENTS roster.
  const mergedClients = React.useMemo(() => {
    const live = (clients ?? []).filter(c => c.active !== false && c.name?.trim());
    if (!live.length) return CLIENTS;
    return Array.from({ length: PLANET_SLOTS }, (_, i) => liveToClientDef(live[i % live.length], i));
  }, [clients]);
  const clientsRef = useRef(mergedClients);
  const imgCacheRef = useRef<Record<string, HTMLImageElement>>({});
  useEffect(() => {
    clientsRef.current = mergedClients;
    mergedClients.forEach(cl => {
      if (!cl.img || imgCacheRef.current[cl.id]?.src === cl.img) return;
      const im = new Image();
      im.src = cl.img;
      im.onload = () => { imgCacheRef.current[cl.id] = im; };
    });
  }, [mergedClients]);

  const openClient = useCallback((cl: ClientDef) => {
    selectedRef.current = cl;
    setSelected(cl);
  }, []);

  useEffect(() => {
    const canvas = cvRef.current, wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = 0, H = 840, CX = 0, CY = 0;
    const resize = () => {
      W = canvas.width = wrap.clientWidth;
      H = canvas.height = Math.max(840, wrap.clientWidth * 0.7);
      CX = W / 2; CY = H / 2 + 40;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);


    // ── Static assets ───────────────────────────────────────────────────────
    const stars = Array.from({ length: 380 }, () => ({
      nx: Math.random(), ny: Math.random(),
      r: Math.random() * 1.6 + 0.2,
      op: Math.random() * 0.55 + 0.05,
      tw: Math.random() * Math.PI * 2,
      ts: 0.003 + Math.random() * 0.009,
    }));

    const asteroids = Array.from({ length: 58 }, () => ({
      angle: Math.random() * Math.PI * 2,
      spd: (0.00009 + Math.random() * 0.00011) * (Math.random() > 0.5 ? 1 : -1),
      orbit: { a: 282 + (Math.random() - 0.5) * 68, e: 0.07 + Math.random() * 0.09, inc: 0.21 + Math.random() * 0.16, lan: Math.random() * Math.PI * 2, dir: 1, spd: 0, n: 0 } as OrbitDef,
      sz: Math.random() * 2 + 0.5,
    }));

    interface Comet { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; trail: [number,number][]; }
    const comets: Comet[] = [];
    let cometTimer = 0;
    const spawnComet = () => {
      const ang = Math.random() * Math.PI * 2, spd = 4 + Math.random() * 3.5;
      comets.push({ x: CX + Math.cos(ang) * 540, y: CY + Math.sin(ang) * 440, vx: -Math.cos(ang) * spd, vy: -Math.sin(ang) * spd, life: 0, maxLife: 75 + Math.floor(Math.random() * 55), trail: [] });
    };

    const planets = makePlanets();

    // ── Interaction ──────────────────────────────────────────────────────────
    let mxN = 0, myN = 0, tmxN = 0, tmyN = 0;
    let hovCI: number | null = null;
    let pulseT = 0;

    const hitTest = (ex: number, ey: number) => {
      const r = canvas.getBoundingClientRect();
      const mx = ex - r.left, my = ey - r.top;
      const sorted = [...planets].sort((a, b) => b.sc - a.sc);
      for (const p of sorted) {
        const cl = clientsRef.current[p.ci]; if (!cl) continue;
        const hitR = (cl.r + 18) * p.sc;
        const dx = mx - (CX + p.sx), dy = my - (CY + p.sy);
        if (dx * dx + dy * dy < hitR * hitR) return p.ci;
      }
      return null;
    };

    const onMove = (e: MouseEvent) => {
      const r = canvas.getBoundingClientRect();
      tmxN = (e.clientX - r.left - W / 2) / (W / 2);
      tmyN = (e.clientY - r.top  - H / 2) / (H / 2);
      hovCI = hitTest(e.clientX, e.clientY);
      canvas.style.cursor = hovCI !== null ? "pointer" : "default";
    };
    const onClick = (e: MouseEvent) => {
      if (selectedRef.current) return; // already open
      const ci = hitTest(e.clientX, e.clientY);
      if (ci !== null && clientsRef.current[ci]) openClient(clientsRef.current[ci]);
    };
    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("click", onClick);
    canvas.addEventListener("mouseleave", () => { hovCI = null; tmxN = 0; tmyN = 0; canvas.style.cursor = "default"; });

    // ── Draw helpers ─────────────────────────────────────────────────────────
    const drawOrbitRing = (orb: OrbitDef, tilt: number, alpha: number, dash: number[]) => {
      ctx.beginPath();
      let first = true;
      for (let i = 0; i <= 128; i++) {
        const θ = (i / 128) * Math.PI * 2;
        const [x3, y3, z3] = orbPos(orb, θ);
        const [sx, sy] = proj(x3, y3, z3, tilt);
        const px = CX + sx + mxN * 14, py = CY + sy + myN * 9;
        first ? (ctx.moveTo(px, py), first = false) : ctx.lineTo(px, py);
      }
      ctx.closePath();
      if (dash.length) ctx.setLineDash(dash); else ctx.setLineDash([]);
      ctx.strokeStyle = `rgba(47, 111, 228,${alpha})`;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.setLineDash([]);
    };

    const drawPlanet = (p: Planet, isHov: boolean, t: number) => {
      const cl = clientsRef.current[p.ci]; if (!cl) return;
      const px = CX + p.sx, py = CY + p.sy, sc = p.sc;
      const baseR = cl.r * sc;
      const pulse = Math.sin(t * 1.1 + p.ci * 0.72) * 0.5 + 0.5;

      if (isHov) {
        // ── Hover: glow card ──────────────────────────────────────────────
        const cw = 162 * sc, ch = 90 * sc;
        const cx2 = px - cw / 2, cy2 = py - ch / 2;

        // Outer halo
        const halo = ctx.createRadialGradient(px, py, 0, px, py, cw);
        halo.addColorStop(0, cl.color + "30"); halo.addColorStop(1, "transparent");
        ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(px, py, cw, 0, Math.PI * 2); ctx.fill();

        // Card
        ctx.beginPath();
        ctx.roundRect(cx2, cy2, cw, ch, 12 * sc);
        const bg = ctx.createLinearGradient(cx2, cy2, cx2, cy2 + ch);
        bg.addColorStop(0, "rgba(11,31,58,0.95)"); bg.addColorStop(1, "rgba(2,5,10,0.98)");
        ctx.fillStyle = bg; ctx.fill();
        ctx.strokeStyle = cl.color + "88"; ctx.lineWidth = 1.4 * sc;
        ctx.beginPath(); ctx.roundRect(cx2, cy2, cw, ch, 12 * sc); ctx.stroke();

        // Status dot
        ctx.shadowColor = cl.color; ctx.shadowBlur = 8;
        ctx.fillStyle = cl.color;
        ctx.beginPath(); ctx.arc(cx2 + cw - 12 * sc, cy2 + 12 * sc, 3 * sc, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;

        // Mini orb + image
        const orbX = cx2 + 26 * sc, orbY = py;
        ctx.save();
        ctx.beginPath(); ctx.arc(orbX, orbY, 20 * sc, 0, Math.PI * 2); ctx.clip();
        const loadedImg = imgCacheRef.current[cl.id];
        if (loadedImg) {
          ctx.drawImage(loadedImg, orbX - 20 * sc, orbY - 20 * sc, 40 * sc, 40 * sc);
          // tint overlay
          ctx.fillStyle = cl.color + "33"; ctx.fillRect(orbX - 20 * sc, orbY - 20 * sc, 40 * sc, 40 * sc);
        } else {
          const og = ctx.createRadialGradient(orbX - 5 * sc, orbY - 5 * sc, 0, orbX, orbY, 20 * sc);
          og.addColorStop(0, "#fffb"); og.addColorStop(0.4, cl.color); og.addColorStop(1, cl.color + "55");
          ctx.fillStyle = og; ctx.fillRect(orbX - 20 * sc, orbY - 20 * sc, 40 * sc, 40 * sc);
        }
        ctx.restore();
        ctx.strokeStyle = cl.color + "88"; ctx.lineWidth = 1.2 * sc;
        ctx.beginPath(); ctx.arc(orbX, orbY, 20 * sc, 0, Math.PI * 2); ctx.stroke();

        // Text
        ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
        ctx.fillStyle = "#ffffff"; ctx.font = `bold ${Math.round(11.5 * sc)}px Syne, sans-serif`;
        ctx.fillText(cl.name, cx2 + 52 * sc, py - 6 * sc);
        ctx.fillStyle = cl.color + "cc"; ctx.font = `${Math.round(9 * sc)}px "DM Sans", sans-serif`;
        ctx.fillText(cl.industry, cx2 + 52 * sc, py + 10 * sc);
        ctx.fillStyle = "rgba(255,255,255,0.28)"; ctx.font = `${Math.round(8.5 * sc)}px "DM Sans", sans-serif`;
        ctx.fillText("Click to explore →", cx2 + 52 * sc, py + 24 * sc);

        // Dashed ring
        ctx.strokeStyle = cl.color + "40"; ctx.lineWidth = 0.8;
        ctx.setLineDash([3, 6]);
        ctx.beginPath(); ctx.arc(px, py, cw * 0.55, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);

      } else {
        // ── Normal planet ─────────────────────────────────────────────────
        const glowR = (baseR * 2.8 + pulse * 10) * sc;

        // Atmosphere
        const ag = ctx.createRadialGradient(px, py, 0, px, py, glowR);
        ag.addColorStop(0, cl.color + "32"); ag.addColorStop(0.55, cl.color + "0c"); ag.addColorStop(1, "transparent");
        ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(px, py, glowR, 0, Math.PI * 2); ctx.fill();

        const loadedImg = imgCacheRef.current[cl.id];

        // Surface gradient base (skipped under a loaded logo so it stays crisp, not tinted)
        if (!loadedImg) {
          const pg = ctx.createRadialGradient(px - baseR * 0.32, py - baseR * 0.32, 0, px, py, baseR);
          pg.addColorStop(0, "#ffffffbb"); pg.addColorStop(0.25, cl.color); pg.addColorStop(0.75, cl.color + "88"); pg.addColorStop(1, "#02050A");
          ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(px, py, baseR, 0, Math.PI * 2); ctx.fill();
        }

        // Client logo texture (clipped circle, near-full opacity for clarity)
        if (loadedImg) {
          ctx.save();
          ctx.beginPath(); ctx.arc(px, py, baseR * 0.96, 0, Math.PI * 2); ctx.clip();
          ctx.fillStyle = "#02050A";
          ctx.fill();
          ctx.globalAlpha = 0.96;
          ctx.drawImage(loadedImg, px - baseR * 0.96, py - baseR * 0.96, baseR * 1.92, baseR * 1.92);
          ctx.globalAlpha = 1;
          // subtle rim to seat the logo into the planet sphere
          ctx.lineWidth = baseR * 0.1;
          ctx.strokeStyle = cl.color + "55";
          ctx.beginPath(); ctx.arc(px, py, baseR * 0.96, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }

        // Specular highlight (on top of image) — softened over logos so it doesn't obscure them
        ctx.fillStyle = loadedImg ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.48)";
        ctx.beginPath(); ctx.arc(px - baseR * 0.30, py - baseR * 0.30, baseR * 0.40, 0, Math.PI * 2); ctx.fill();

        // Saturn-style ring for larger planets
        if (cl.r >= 30) {
          ctx.save();
          ctx.strokeStyle = cl.color + "50"; ctx.lineWidth = 1.2 * sc;
          ctx.beginPath(); ctx.ellipse(px, py, baseR * 1.72, baseR * 0.38, -0.26, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }

        // Label
        if (sc > 0.68) {
          ctx.fillStyle = `rgba(255,255,255,${0.55 * Math.min(sc, 1)})`;
          ctx.font = `${Math.round(9.5 * sc)}px "DM Sans", sans-serif`;
          ctx.textAlign = "center"; ctx.textBaseline = "top";
          ctx.fillText(cl.name, px, py + baseR + 5 * sc);
        }
      }
    };

    const drawBeam = (px: number, py: number, color: string) => {
      pulseT += 0.02;
      const t2 = (Math.sin(pulseT * 2.2) * 0.5 + 0.5);
      // Line
      const bl = ctx.createLinearGradient(CX, CY, px, py);
      bl.addColorStop(0, "rgba(95, 168, 255,0.0)"); bl.addColorStop(0.35, "rgba(95, 168, 255,0.22)"); bl.addColorStop(1, color + "55");
      ctx.strokeStyle = bl; ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 8]); ctx.beginPath(); ctx.moveTo(CX, CY); ctx.lineTo(px, py); ctx.stroke(); ctx.setLineDash([]);
      // Traveling dot
      const bx = CX + (px - CX) * t2, by = CY + (py - CY) * t2;
      ctx.shadowColor = "#5FA8FF"; ctx.shadowBlur = 16;
      const dg = ctx.createRadialGradient(bx, by, 0, bx, by, 10);
      dg.addColorStop(0, "#ffffff"); dg.addColorStop(0.4, "#5FA8FF"); dg.addColorStop(1, "transparent");
      ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(bx, by, 10, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
    };

    // ── Main loop ─────────────────────────────────────────────────────────────
    let raf = 0, t = 0;

    const frame = () => {
      t += 0.012; cometTimer++;
      mxN += (tmxN - mxN) * 0.055; myN += (tmyN - myN) * 0.055;
      const tilt = 0.27 + myN * 0.08;

      ctx.fillStyle = "#02050A"; ctx.fillRect(0, 0, W, H);

      // Nebula
      const ng = ctx.createRadialGradient(CX + mxN * 28, CY + myN * 20, 0, CX, CY, H * 0.72);
      ng.addColorStop(0, "rgba(18,62,122,0.26)"); ng.addColorStop(0.4, "rgba(47, 111, 228,0.07)"); ng.addColorStop(1, "transparent");
      ctx.fillStyle = ng; ctx.fillRect(0, 0, W, H);

      // Grid
      const gs = 56, breathe = Math.sin(t * 0.45) * 0.005 + 0.010;
      ctx.strokeStyle = `rgba(47, 111, 228,${breathe})`; ctx.lineWidth = 0.5;
      const gox = ((mxN * 14) % gs + gs) % gs, goy = ((myN * 9) % gs + gs) % gs;
      for (let x = -gox; x < W; x += gs) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = -goy; y < H; y += gs) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      // Stars
      stars.forEach(s => {
        s.tw += s.ts;
        const op = s.op * (0.45 + Math.abs(Math.sin(s.tw)) * 0.55);
        ctx.fillStyle = `rgba(255,255,255,${op})`;
        ctx.beginPath(); ctx.arc(s.nx * W + mxN * 9, s.ny * H + myN * 6, s.r, 0, Math.PI * 2); ctx.fill();
      });

      // Orbit rings — more visible, different dash patterns
      drawOrbitRing(ORBITS[0], tilt, 0.22, []);
      drawOrbitRing(ORBITS[1], tilt, 0.16, [6, 10]);
      drawOrbitRing(ORBITS[2], tilt, 0.20, []);

      // Orbit ring glow pass (soft second stroke)
      ctx.lineWidth = 4;
      ORBITS.forEach((orb, i) => {
        ctx.beginPath();
        let first = true;
        for (let j = 0; j <= 128; j++) {
          const θ = (j / 128) * Math.PI * 2;
          const [x3, y3, z3] = orbPos(orb, θ);
          const [sx, sy] = proj(x3, y3, z3, tilt);
          const px = CX + sx + mxN * 14, py = CY + sy + myN * 9;
          first ? (ctx.moveTo(px, py), first = false) : ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.strokeStyle = `rgba(47, 111, 228,${0.04 + i * 0.01})`;
        ctx.stroke();
      });
      ctx.lineWidth = 1;

      // Asteroids
      asteroids.forEach(ast => {
        ast.angle += ast.spd;
        const [x3, y3, z3] = orbPos(ast.orbit, ast.angle);
        const [sx, sy, sc] = proj(x3, y3, z3, tilt);
        ctx.fillStyle = `rgba(95, 168, 255,${0.12 + sc * 0.22})`;
        ctx.beginPath(); ctx.arc(CX + sx + mxN * 22, CY + sy + myN * 15, ast.sz * sc, 0, Math.PI * 2); ctx.fill();
      });

      // Update + sort planets
      planets.forEach(p => {
        const orb = ORBITS[p.oi];
        const hovOrb = hovCI !== null ? (planets.find(pl => pl.ci === hovCI)?.oi ?? -1) : -1;
        const speedMod = p.oi === hovOrb ? 0.05 : 1;
        p.phase += orb.spd * orb.dir * speedMod;
        const [x3, y3, z3] = orbPos(orb, p.phase);
        const [sx, sy, sc] = proj(x3, y3, z3, tilt);
        p.sx = sx + mxN * 30; p.sy = sy + myN * 20; p.sz = z3; p.sc = sc;
      });
      const sorted = [...planets].sort((a, b) => a.sz - b.sz);

      // Draw back planets
      sorted.forEach(p => { if (p.ci !== hovCI) drawPlanet(p, false, t); });

      // AI Core
      const coreX = CX + mxN * 18, coreY = CY + myN * 12;
      const pulse = Math.sin(t * 1.5) * 0.5 + 0.5;
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = `rgba(95, 168, 255,${(0.10 + pulse * 0.08) * (1 - i * 0.28)})`;
        ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.arc(coreX, coreY, [76, 53, 36][i] + pulse * (4 - i * 1.2), 0, Math.PI * 2); ctx.stroke();
      }
      const cg1 = ctx.createRadialGradient(coreX, coreY, 0, coreX, coreY, 74);
      cg1.addColorStop(0, `rgba(95, 168, 255,${0.30 + pulse * 0.18})`); cg1.addColorStop(1, "transparent");
      ctx.fillStyle = cg1; ctx.beginPath(); ctx.arc(coreX, coreY, 74, 0, Math.PI * 2); ctx.fill();
      const cg2 = ctx.createRadialGradient(coreX - 9, coreY - 9, 0, coreX, coreY, 28);
      cg2.addColorStop(0, "#8ee8ff"); cg2.addColorStop(0.35, "#2F6FE4"); cg2.addColorStop(0.7, "#0e3878"); cg2.addColorStop(1, "#02050A");
      ctx.fillStyle = cg2; ctx.beginPath(); ctx.arc(coreX, coreY, 28, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.beginPath(); ctx.arc(coreX - 9, coreY - 9, 11, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(95, 168, 255,${0.6 + pulse * 0.35})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(coreX, coreY, 28, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.85)"; ctx.font = "bold 7.5px Syne, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("AI CORE", coreX, coreY + 1);

      // Beam + hovered planet
      if (hovCI !== null) {
        const hp = planets.find(p => p.ci === hovCI);
        if (hp) { drawBeam(CX + hp.sx, CY + hp.sy, clientsRef.current[hp.ci]?.color ?? "#2F6FE4"); drawPlanet(hp, true, t); }
      }

      // Comets
      if (cometTimer > 310 + Math.random() * 240) { spawnComet(); cometTimer = 0; }
      for (let i = comets.length - 1; i >= 0; i--) {
        const c = comets[i]; c.life++;
        c.trail.push([c.x, c.y]); if (c.trail.length > 22) c.trail.shift();
        c.x += c.vx; c.y += c.vy;
        const fade = c.life < 10 ? c.life / 10 : c.life > c.maxLife - 10 ? (c.maxLife - c.life) / 10 : 1;
        for (let j = 1; j < c.trail.length; j++) {
          ctx.strokeStyle = `rgba(255,255,255,${(j / c.trail.length) * 0.30 * fade})`; ctx.lineWidth = (j / c.trail.length) * 2;
          ctx.beginPath(); ctx.moveTo(c.trail[j-1][0], c.trail[j-1][1]); ctx.lineTo(c.trail[j][0], c.trail[j][1]); ctx.stroke();
        }
        ctx.fillStyle = `rgba(255,255,255,${0.85 * fade})`; ctx.beginPath(); ctx.arc(c.x, c.y, 2.2, 0, Math.PI * 2); ctx.fill();
        if (c.life >= c.maxLife) comets.splice(i, 1);
      }

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => { cancelAnimationFrame(raf); ro.disconnect(); canvas.removeEventListener("mousemove", onMove); canvas.removeEventListener("click", onClick); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep selectedRef in sync so the canvas click handler can check it
  useEffect(() => { selectedRef.current = selected; }, [selected]);

  return (
    <section id="clients" className="relative bg-transparent border-t border-white/5 overflow-hidden">

      {/* Header */}
      <div className="relative z-10 pt-20 pb-2 px-6 text-center flex flex-col items-center gap-4 pointer-events-none">
        <span className="text-base md:text-lg font-bold font-syne uppercase tracking-[0.28em] text-brand-cyan">
          {isRtl ? "شبكة العملاء" : "Client Network"}
        </span>
        <h2 className="text-4xl md:text-6xl font-extrabold font-syne text-white uppercase tracking-tight">
          {isRtl ? (<>موثوق من <span style={{ color: "#2F6FE4" }}>شركات رائدة</span></>) : (<>Trusted By <span style={{ color: "#2F6FE4" }}>Visionary</span> Companies</>)}
        </h2>
        <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
        <p className="text-white/50 text-base max-w-xl leading-relaxed font-dm-sans">
          {isRtl ? "اضغط على أي كوكب لاستكشاف تفاصيل العميل." : "Click any planet to explore client details."}
        </p>
      </div>

      {/* Canvas */}
      <div ref={wrapRef} className="w-full">
        <canvas ref={cvRef} className="block w-full" />
      </div>

      {/* Stats */}
      <div className="relative z-10 max-w-3xl mx-auto px-6 pb-16 -mt-4">
        <div className="grid grid-cols-3 gap-px rounded-2xl overflow-hidden" style={{ border: "1px solid rgba(255,255,255,0.05)" }}>
          {[
            { num: "50+", label: isRtl ? "عميل نشط"   : "Active Clients"    },
            { num: "98%", label: isRtl ? "معدل الرضا"  : "Satisfaction Rate" },
            { num: "12+", label: isRtl ? "قطاع صناعي" : "Industries Served" },
          ].map(s => (
            <div key={s.num} className="flex flex-col items-center gap-1 py-6" style={{ background: "rgba(11,31,58,0.6)", backdropFilter: "blur(8px)" }}>
              <span className="font-syne font-black text-2xl" style={{ color: "#2F6FE4" }}>{s.num}</span>
              <span className="font-dm-sans text-xs text-white/40">{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Client detail modal */}
      {selected && (
        <ClientModal
          client={selected}
          onClose={() => setSelected(null)}
          locale={locale}
        />
      )}
    </section>
  );
}
