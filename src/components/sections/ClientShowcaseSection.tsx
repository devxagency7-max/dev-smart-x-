"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLocale } from "next-intl";
import { X, Globe, MessageCircle, ArrowUpRight, Lock } from "lucide-react";
import { getClients } from "@/content/projects";
import { whatsappLink } from "@/content/site";

// ─────────────────────────────────────────────────────────────────────────────
//  Clients — a 3D ring of the real clients from src/content/projects.ts.
//  Pure CSS transforms (preserve-3d + rotateY): the compositor drives it.
//  Each client appears once; the ring sizes itself to however many there are.
// ─────────────────────────────────────────────────────────────────────────────

type Client = ReturnType<typeof getClients>[number];
const CLIENTS = getClients();

function ClientModal({ client, onClose }: { client: Client; onClose: () => void }) {
  const locale = useLocale();
  const isRtl = locale === "ar";
  const L = (b: { en: string; ar: string }) => (isRtl ? b.ar : b.en);
  const accent = client.projects[0].accent;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4"
      style={{ background: "rgba(2,5,10,0.75)", backdropFilter: "blur(12px)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      role="dialog"
      aria-modal="true"
      aria-label={L(client.name)}
    >
      <div
        className="relative w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-2xl"
        style={{
          background: "linear-gradient(135deg, rgba(11,31,58,0.97) 0%, rgba(2,5,10,0.99) 100%)",
          border: `1px solid ${accent}55`,
          boxShadow: `0 0 60px ${accent}22, 0 24px 80px rgba(0,0,0,0.7)`,
          animation: "modal-in 0.35s cubic-bezier(0.34,1.56,0.64,1) forwards",
        }}
      >
        <div className="h-1 w-full sticky top-0 z-10" style={{ background: `linear-gradient(90deg, transparent, ${accent}, transparent)` }} />

        <div className="flex items-start justify-between p-6 pb-4 gap-4">
          <div className="flex items-center gap-4">
            <div
              className="w-24 h-24 rounded-2xl flex-shrink-0 flex items-center justify-center p-3"
              style={{ background: client.logoBg, boxShadow: `0 0 30px ${accent}44` }}
            >
              <img src={client.logo} alt={L(client.name)} className="max-w-full max-h-full object-contain" />
            </div>
            <div>
              <h3 className="font-syne font-black text-xl text-white leading-tight">{L(client.name)}</h3>
              <span
                className="inline-block mt-2 text-[10px] font-bold font-syne tracking-wider px-2 py-0.5 rounded-full"
                style={{ color: "#fff", background: accent + "26", border: `1px solid ${accent}40` }}
              >
                {L(client.sector)}
              </span>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label={isRtl ? "إغلاق" : "Close"} className="p-2 rounded-xl text-white/30 hover:text-white hover:bg-white/5 transition-all cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* What we built for them */}
        <div className="px-6 pb-5 flex flex-col gap-3">
          <span className="text-[10px] font-bold font-syne uppercase tracking-wider text-white/35">
            {isRtl ? "اللي عملناه معاهم" : "What we built"}
          </span>
          {client.projects.map((p) => (
            <Link
              key={p.id}
              href={`/${locale}/portfolio/${p.id}`}
              className="group block p-4 rounded-xl transition-colors"
              style={{ background: accent + "0c", border: `1px solid ${accent}26` }}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-syne font-bold text-sm text-white group-hover:text-brand-blue-glow transition-colors">{L(p.title)}</span>
                {p.confidential
                  ? <Lock className="w-3.5 h-3.5 text-white/35 shrink-0" />
                  : <ArrowUpRight className="w-4 h-4 text-white/40 shrink-0 rtl:-scale-x-100" />}
              </div>
              <p className="text-white/60 text-[13px] leading-relaxed font-dm-sans mt-1.5 line-clamp-3">{L(p.summary)}</p>
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 px-6 pb-6">
          {client.website && (
            <a
              href={client.website}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-w-[140px] flex items-center justify-center gap-2 py-3 rounded-xl font-syne font-bold text-sm text-white transition-colors"
              style={{ background: `linear-gradient(135deg, ${accent}33, ${accent}18)`, border: `1px solid ${accent}44` }}
            >
              <Globe className="w-4 h-4" />
              {isRtl ? "موقعهم" : "Their website"}
            </a>
          )}
          <a
            href={whatsappLink(isRtl ? "أهلاً DevSmartX، عايز أعمل مشروع زي اللي عملتوه لـ " + client.name.ar : "Hi DevSmartX, I'd like something like what you built for " + client.name.en)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 min-w-[140px] flex items-center justify-center gap-2 py-3 rounded-xl font-syne font-bold text-sm text-white transition-shadow"
            style={{ background: "#2F6FE4", boxShadow: "0 0 20px rgba(47,111,228,0.4)" }}
          >
            <MessageCircle className="w-4 h-4" />
            {isRtl ? "عايز زيه" : "I want one like it"}
          </a>
        </div>
      </div>

      <style>{`
        @keyframes modal-in {
          from { opacity: 0; transform: scale(0.9) translateY(20px); }
          to   { opacity: 1; transform: scale(1)   translateY(0);    }
        }
      `}</style>
    </div>
  );
}

export default function ClientShowcaseSection() {
  const locale = useLocale();
  const isRtl = locale === "ar";
  const [selected, setSelected] = useState<Client | null>(null);

  const count = CLIENTS.length;
  // Radius grows with the roster so cards never overlap on the ring.
  const radius = Math.round(Math.max(300, (190 * count) / (2 * Math.PI)));
  const step = 360 / count;

  return (
    <section id="clients" className="relative py-28 overflow-hidden border-t border-white/5">
      <div className="relative z-10 px-6 text-center flex flex-col items-center gap-4">
        <span className="text-base md:text-lg font-bold font-syne uppercase tracking-[0.28em] text-brand-cyan">
          {isRtl ? "عملاءنا" : "Our Clients"}
        </span>
        <h2 className="section-title">
          {isRtl
            ? (<>اشتغلنا مع <span style={{ color: "#2F6FE4" }}>ناس بتثق فينا</span></>)
            : (<>Companies That <span style={{ color: "#2F6FE4" }}>Trust Us</span></>)}
        </h2>
        <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
        <p className="text-white/50 text-base max-w-xl leading-relaxed font-dm-sans">
          {isRtl ? "دوس على أي عميل علشان تشوف عملناله إيه." : "Tap any client to see what we built for them."}
        </p>
      </div>

      <div className="client-ring-stage" style={{ ["--ring-count" as string]: count }}>
        <div className="client-ring" style={{ ["--ring-radius" as string]: `${radius}px` }}>
          {CLIENTS.map((c, i) => (
            <button
              key={c.logo}
              type="button"
              onClick={() => setSelected(c)}
              className="client-card"
              style={{ ["--card-angle" as string]: `${i * step}deg` }}
              aria-label={isRtl ? c.name.ar : c.name.en}
            >
              <span className="client-card-inner">
                <span className="client-card-face">
                  <span className="client-card-logo" style={{ background: c.logoBg }}>
                    <img src={c.logo} alt="" draggable={false} loading="lazy" decoding="async" />
                  </span>
                  <span className="client-card-name">{isRtl ? c.name.ar : c.name.en}</span>
                  <span className="client-card-industry">{isRtl ? c.sector.ar : c.sector.en}</span>
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>

      {selected && <ClientModal client={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}
