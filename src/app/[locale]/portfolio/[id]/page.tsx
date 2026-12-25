import { notFound } from "next/navigation";
import Link from "next/link";
import { setRequestLocale } from "next-intl/server";
import { ArrowLeft, ArrowUpRight, Globe, Lock, Check, MessageCircle } from "lucide-react";
import { PROJECTS, CATEGORY_LABELS, getProject, shotFor, type ProjectLink, type ProjectShot } from "@/content/projects";
import { SITE, whatsappLink } from "@/content/site";
import { pageMetadata } from "@/lib/page-meta";
import ProjectCard from "@/components/ProjectCard";

type Props = { params: Promise<{ id: string; locale: string }> };

// Every case study is known at build time.
export function generateStaticParams() {
  return PROJECTS.map((p) => ({ id: p.id }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Props) {
  const { id, locale } = await params;
  const p = getProject(id);
  if (!p) return { title: "Not found | DevSmartX" };
  const meta = pageMetadata(locale, `/portfolio/${id}`, p.title, p.summary);
  if (p.cover && !p.confidential) meta.openGraph = { ...meta.openGraph, images: [p.cover] };
  return meta;
}

const LINK_LABEL: Record<ProjectLink["kind"], { en: string; ar: string }> = {
  website: { en: "Visit the website", ar: "زور الموقع" },
  "google-play": { en: "Google Play", ar: "Google Play" },
  "app-store": { en: "App Store", ar: "App Store" },
  client: { en: "Client website", ar: "موقع العميل" },
};

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden>
      <path d="M3.6 1.8 13.8 12 3.6 22.2c-.4-.2-.6-.6-.6-1.1V2.9c0-.5.2-.9.6-1.1Zm11.3 11.3 2.6 2.6-11.9 6.8 9.3-9.4Zm3.9-3.1 2.8 1.6c.8.5.8 1.6 0 2.1l-2.8 1.6-2.9-2.8 2.9-2.5ZM5.6 1.5l11.9 6.8-2.6 2.6-9.3-9.4Z" />
    </svg>
  );
}
function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden>
      <path d="M16.4 12.6c0-2.4 2-3.6 2.1-3.7-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.7.9-.8 0-1.9-.9-3.2-.8-1.6 0-3.1 1-4 2.4-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8 1.5 0 1.9.8 3.2.8 1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8-.1 0-2.5-1-2.5-3.9ZM14 5.5c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1 .1 2.1-.6 2.8-1.4Z" />
    </svg>
  );
}

function DesktopShot({ shot, alt }: { shot: ProjectShot; alt: string }) {
  return (
    <figure className="glass-panel rounded-2xl overflow-hidden border border-white/10 shadow-[0_30px_80px_rgba(0,0,0,0.45)]">
      <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-white/5 bg-white/[0.03]">
        <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]/80" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]/80" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]/80" />
      </div>
      <img src={shot.src} alt={alt} loading="lazy" decoding="async" className="block w-full h-auto" />
    </figure>
  );
}

function PhoneShot({ shot, alt }: { shot: ProjectShot; alt: string }) {
  return (
    <figure className="shrink-0 w-[200px] sm:w-[220px] rounded-[2rem] border-[6px] border-[#0b0f16] bg-[#0b0f16] overflow-hidden shadow-[0_30px_70px_rgba(0,0,0,0.55)] ring-1 ring-white/10">
      <img src={shot.src} alt={alt} loading="lazy" decoding="async" className="block w-full h-auto rounded-[1.5rem]" />
    </figure>
  );
}

export default async function ProjectPage({ params }: Props) {
  const { id, locale } = await params;
  setRequestLocale(locale);
  const p = getProject(id);
  if (!p) notFound();

  const isAr = locale === "ar";
  const L = (b: { en: string; ar: string }) => (isAr ? b.ar : b.en);
  const gallery = (p.gallery ?? []).map((g) => ({ ...g, src: shotFor(g.src, locale) }));
  const desktop = gallery.filter((g) => g.frame !== "phone");
  const phones = gallery.filter((g) => g.frame === "phone");
  const others = PROJECTS.filter((o) => o.id !== p.id).slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: L(p.title),
    description: L(p.summary),
    creator: { "@type": "Organization", name: SITE.name, url: SITE.url },
    about: { "@type": "Organization", name: L(p.client) },
    keywords: p.tags.join(", "),
  };

  return (
    <article className="relative min-h-screen pt-32 pb-24 px-6 overflow-hidden">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="absolute inset-0 digital-grid opacity-15 -z-20" />
      <div
        className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[600px] -z-10 opacity-40 pointer-events-none blur-3xl"
        style={{ background: `radial-gradient(closest-side, ${p.accent}55, transparent)` }}
      />

      <div className="max-w-6xl mx-auto flex flex-col gap-16">
        {/* ── Header ── */}
        <header className="flex flex-col gap-7">
          <Link href={`/${locale}/portfolio`} className="inline-flex items-center gap-2 text-sm text-white/45 hover:text-brand-blue-glow transition-colors w-fit">
            <ArrowLeft className="w-4 h-4 rtl:-scale-x-100" />
            {isAr ? "كل المشاريع" : "All projects"}
          </Link>

          <div className="flex items-center gap-4">
            <span className="w-16 h-16 rounded-2xl flex items-center justify-center p-2.5 shadow-xl" style={{ background: p.logoBg, boxShadow: `0 0 40px ${p.accent}33` }}>
              <img src={p.clientLogo} alt={L(p.client)} className="max-w-full max-h-full object-contain" />
            </span>
            <div className="flex flex-col gap-1.5">
              <span className="font-syne font-bold text-white/80">{L(p.client)}</span>
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="px-2.5 py-0.5 rounded-full border text-white" style={{ borderColor: `${p.accent}55`, background: `${p.accent}22` }}>
                  {L(CATEGORY_LABELS[p.category])}
                </span>
                <span className="text-white/40">{L(p.sector)}</span>
              </div>
            </div>
          </div>

          <h1 className="font-syne font-black text-white text-3xl md:text-5xl leading-[1.1] max-w-4xl">{L(p.title)}</h1>
          <p className="text-white/60 text-base md:text-lg leading-[1.9] max-w-3xl font-dm-sans">{L(p.summary)}</p>

          {p.links.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {p.links.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-bold border border-white/10 bg-white/[0.04] backdrop-blur-md text-white/85 hover:text-white hover:border-brand-blue-electric/50 transition-colors"
                >
                  {l.kind === "google-play" ? <PlayIcon /> : l.kind === "app-store" ? <AppleIcon /> : <Globe className="w-4 h-4" />}
                  {L(LINK_LABEL[l.kind])}
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60 rtl:-scale-x-100" />
                </a>
              ))}
            </div>
          )}
        </header>

        {/* ── Lead visual ── */}
        {p.confidential ? (
          <div className="glass-panel rounded-3xl p-8 md:p-10 flex flex-col md:flex-row items-center gap-8 border border-white/10">
            <span className="w-36 h-36 rounded-3xl flex items-center justify-center p-5 shrink-0" style={{ background: p.logoBg, boxShadow: `0 0 60px ${p.accent}40` }}>
              <img src={p.clientLogo} alt={L(p.client)} className="max-w-full max-h-full object-contain" />
            </span>
            <div className="flex flex-col gap-3 text-center md:text-start">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-white/80 justify-center md:justify-start">
                <Lock className="w-4 h-4" /> {isAr ? "نظام داخلي خاص بالعميل" : "A private, internal system"}
              </span>
              <p className="text-white/50 text-sm leading-relaxed max-w-xl">
                {isAr
                  ? "النظام ده شغال جوه شركة العميل، فاحتراماً لخصوصيته بنوصف الشغل من بره بس — من غير شاشات ولا بيانات داخلية."
                  : "This system runs inside the client's business, so out of respect for their privacy we describe it from the outside only — no screens, no internal data."}
              </p>
            </div>
          </div>
        ) : desktop[0] ? (
          <DesktopShot shot={desktop[0]} alt={L(desktop[0].alt)} />
        ) : phones.length > 0 ? (
          // A mobile-only project: its screens, side by side at one size.
          <div className="flex gap-6 overflow-x-auto pb-4 -mx-6 px-6 snap-x [scrollbar-width:thin] md:justify-center">
            {phones.map((s) => (
              <div key={s.src} className="snap-center"><PhoneShot shot={s} alt={L(s.alt)} /></div>
            ))}
          </div>
        ) : null}

        {/* ── Results ── */}
        {p.results && p.results.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {p.results.map((r) => (
              <div key={r.value + r.label.en} className="glass-panel rounded-2xl p-6 flex flex-col gap-1 border border-white/5">
                <span className="font-syne font-black text-3xl" style={{ color: p.accent }}>{r.value}</span>
                <span className="text-white/55 text-sm">{L(r.label)}</span>
              </div>
            ))}
          </div>
        )}

        {/* ── Challenge / Solution ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="glass-panel rounded-3xl p-8 flex flex-col gap-4 border border-white/5">
            <h2 className="font-syne font-bold text-lg text-white">{isAr ? "المشكلة" : "The challenge"}</h2>
            <p className="text-white/60 leading-[1.9] text-[15px] font-dm-sans">{L(p.challenge)}</p>
          </section>
          <section className="glass-panel rounded-3xl p-8 flex flex-col gap-4 border border-white/5">
            <h2 className="font-syne font-bold text-lg text-white">{isAr ? "اللي عملناه" : "What we built"}</h2>
            <p className="text-white/60 leading-[1.9] text-[15px] font-dm-sans">{L(p.solution)}</p>
          </section>
        </div>

        {/* ── Features ── */}
        <section className="flex flex-col gap-6">
          <h2 className="font-syne font-bold text-xl text-white">{isAr ? "أهم المميزات" : "Key features"}</h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {(isAr ? p.features.ar : p.features.en).map((f) => (
              <li key={f} className="glass-panel rounded-2xl px-5 py-4 flex items-start gap-3 border border-white/5 text-sm text-white/75">
                <Check className="w-4 h-4 mt-0.5 shrink-0" style={{ color: p.accent }} />
                {f}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            {p.tags.map((t) => (
              <span key={t} className="px-3 py-1 rounded-full text-[11px] font-mono text-white/45 border border-white/10 bg-white/[0.02]">{t}</span>
            ))}
          </div>
        </section>

        {/* ── Gallery ── */}
        {!p.confidential && (desktop.length > 1 || (desktop.length > 0 && phones.length > 0)) && (
          <section className="flex flex-col gap-8">
            <h2 className="font-syne font-bold text-xl text-white">{isAr ? "من جوه المشروع" : "A closer look"}</h2>
            {desktop.length > 1 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {desktop.slice(1).map((s) => <DesktopShot key={s.src} shot={s} alt={L(s.alt)} />)}
              </div>
            )}
            {desktop.length > 0 && phones.length > 0 && (
              <div className="flex gap-6 overflow-x-auto pb-4 -mx-6 px-6 snap-x [scrollbar-width:thin] md:justify-center">
                {phones.map((s) => (
                  <div key={s.src} className="snap-center"><PhoneShot shot={s} alt={L(s.alt)} /></div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ── CTA ── */}
        <section className="glass-panel rounded-3xl p-10 md:p-14 flex flex-col items-center text-center gap-5 border border-white/10">
          <h2 className="font-syne font-black text-2xl md:text-3xl text-white">
            {isAr ? "عايز حاجة زي كده لشغلك؟" : "Want something like this for your business?"}
          </h2>
          <p className="text-white/55 max-w-lg">
            {isAr ? "ابعتلنا على واتساب واحكيلنا محتاج إيه — بنرد في نفس اليوم." : "Message us on WhatsApp and tell us what you need — we reply the same day."}
          </p>
          <a
            href={whatsappLink(isAr ? `أهلاً DevSmartX، شفت مشروع "${p.title.ar}" وعايز حاجة زيه.` : `Hi DevSmartX, I saw "${p.title.en}" and I'd like something similar.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-full font-bold text-sm text-white bg-brand-blue-electric shadow-[0_0_30px_rgba(47,111,228,0.45)] hover:shadow-[0_0_50px_rgba(95,168,255,0.6)] transition-shadow"
          >
            <MessageCircle className="w-4 h-4" />
            {isAr ? "كلمنا على واتساب" : "Chat on WhatsApp"}
          </a>
        </section>

        {/* ── More work ── */}
        <section className="flex flex-col gap-6">
          <h2 className="font-syne font-bold text-xl text-white">{isAr ? "مشاريع تانية" : "More work"}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {others.map((o) => <ProjectCard key={o.id} project={o} />)}
          </div>
        </section>
      </div>
    </article>
  );
}
