"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import HeroShowcase from "@/components/HeroShowcase";
import { PenTool, Code2, TrendingUp, Workflow, ShieldCheck } from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
//  The film — the scroll bar is the playhead.
//
//  A tall wrapper holds a `position: sticky` stage. The scenes cross-fade
//  against scroll progress, so moving the wheel plays the sequence and moving
//  it back rewinds it. Sticky does the holding rather than ScrollTrigger's own
//  pin: pin-spacer rewrites the document height, which fights Lenis, while
//  sticky is handled by the browser and leaves ScrollTrigger reading only.
//
//  It plays on wide viewports with motion allowed. Everywhere else — phones,
//  reduced-motion — gsap.matchMedia never arms it and CSS lays the same five
//  scenes out as an ordinary stacked list. Nobody gets a hijacked phone scroll
//  and no content is hidden from a crawler.
// ─────────────────────────────────────────────────────────────────────────────

const ACT_COUNT = 5;

export default function JourneyFilm() {
  const locale = useLocale();
  const isRtl = locale === "ar";

  const wrapRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const sceneRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState(0);
  // Only the scrubbed build drives `active`. Stacked (phone / reduced motion)
  // leaves it at zero forever, so nothing downstream may depend on it there.
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();

    mm.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => {
        const scenes = sceneRefs.current.filter(Boolean) as HTMLDivElement[];
        if (scenes.length !== ACT_COUNT || !wrapRef.current) return;

        setArmed(true);

        // Opening frame: act one already on screen, the rest struck.
        gsap.set(scenes[0], { autoAlpha: 1, yPercent: 0, scale: 1 });
        gsap.set(scenes.slice(1), { autoAlpha: 0, yPercent: 10, scale: 0.95 });

        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: {
            trigger: wrapRef.current,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.6,
            onUpdate: (self) => {
              const i = Math.min(
                ACT_COUNT - 1,
                Math.max(0, Math.floor(self.progress * ACT_COUNT))
              );
              setActive((prev) => (prev === i ? prev : i));
              if (barRef.current) {
                gsap.set(barRef.current, { scaleX: self.progress });
              }
            },
          },
        });

        // One act per screen of scroll, held for roughly seventy percent of
        // it and cut in the remaining thirty. An even split reads as a
        // permanent dissolve rather than as a sequence of shots.
        const CUT = 0.3;
        scenes.forEach((el, i) => {
          if (i > 0) {
            tl.fromTo(
              el,
              { autoAlpha: 0, yPercent: 10, scale: 0.95 },
              { autoAlpha: 1, yPercent: 0, scale: 1, duration: CUT },
              i - CUT / 2
            );
          }
          if (i < ACT_COUNT - 1) {
            tl.to(
              el,
              { autoAlpha: 0, yPercent: -10, scale: 1.05, duration: CUT },
              i + 1 - CUT / 2
            );
          }
        });

        // The mark drifts and brightens underneath the whole sequence, then
        // takes the last act for itself.
        if (logoRef.current) {
          tl.fromTo(
            logoRef.current,
            { scale: 0.82, opacity: 0.07, rotate: -3 },
            { scale: 1.06, opacity: 0.16, rotate: 2, duration: 3.75, ease: "none" },
            0
          ).to(
            logoRef.current,
            { scale: 1.22, opacity: 0.34, rotate: 0, duration: 1.25, ease: "power2.out" },
            3.75
          );
        }

        // Hold on the closing frame.
        tl.to({}, { duration: 0.25 }, ACT_COUNT - 0.25);

        return () => { tl.kill(); setArmed(false); };
      }
    );

    return () => { mm.revert(); };
  }, []);

  // Phones and reduced-motion get the stacked layout, which until now simply
  // sat there: the decorative keyframes ran but nothing responded to the
  // scroll, so the film read as a long column of text. Each act now earns its
  // own entrance as it comes into view.
  //
  // The hidden state is applied only once this effect has run (via the
  // .film-animated class), so with JavaScript off nothing is ever invisible.
  useEffect(() => {
    const scrubbed = window.matchMedia(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)"
    );
    if (scrubbed.matches) return;              // the timeline owns these nodes

    const wrap = wrapRef.current;
    const scenes = sceneRefs.current.filter(Boolean) as HTMLDivElement[];
    if (!wrap || !scenes.length) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    wrap.classList.add("film-animated");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("is-revealed");
          io.unobserve(e.target);              // one entrance per act, not a loop
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -10% 0px" }
    );
    scenes.forEach((el) => io.observe(el));

    return () => {
      io.disconnect();
      wrap.classList.remove("film-animated");
    };
  }, []);

  const t = (en: string, ar: string) => (isRtl ? ar : en);

  const acts = [
    {
      key: "design",
      icon: PenTool,
      kicker: t("Act 01", "المشهد ٠١"),
      title: t("Design", "التصميم"),
      head: t("We draw the system before a line is written.", "بنرسم النظام قبل ما نكتب سطر كود."),
      body: t(
        "Your workflow on paper first — screens, roles, data, and the path a single order takes end to end. You approve the blueprint, not a surprise.",
        "شغلك بيتحط على الورق الأول — الشاشات والصلاحيات والبيانات ورحلة الطلب من أوله لآخره. بتوافق على المخطط، مش على مفاجأة."
      ),
    },
    {
      key: "build",
      icon: Code2,
      kicker: t("Act 02", "المشهد ٠٢"),
      title: t("Build", "البناء"),
      head: t("Then we build it properly.", "وبعدين بنبنيه صح."),
      body: t(
        "Typed, tested, reviewed, shipped in increments you can see. No black box, no six months of silence followed by a demo.",
        "كود متراجَع ومختبَر، وبيتسلّم على مراحل إنت شايفها بعينك. مفيش صندوق مقفول ولا ٦ شهور سكوت وبعدين عرض."
      ),
    },
    {
      key: "growth",
      icon: TrendingUp,
      kicker: t("Act 03", "المشهد ٠٣"),
      title: t("Growth", "النمو"),
      head: t("The numbers start moving.", "والأرقام تبدأ تتحرك."),
      body: t(
        "Orders, fulfilment, revenue — on one live board, on the desk and in the field. The system stops being a cost and starts being an instrument.",
        "الطلبات والتنفيذ والإيرادات — على لوحة واحدة مباشرة، على المكتب وفي الميدان. النظام يبطل يبقى تكلفة ويبقى أداة."
      ),
    },
    {
      key: "solutions",
      icon: Workflow,
      kicker: t("Act 04", "المشهد ٠٤"),
      title: t("Solutions", "الحلول"),
      head: t("One core, every branch it needs.", "قلب واحد، وكل فرع محتاجه."),
      body: t(
        "Web, mobile, dashboards, automations, integrations — grown out of the same core instead of bolted on as four disconnected tools.",
        "ويب وموبايل ولوحات تحكم وأتمتة وتكاملات — كلها طالعة من نفس القلب، مش أربع أدوات متلزقة ببعض."
      ),
    },
    {
      key: "rest",
      icon: ShieldCheck,
      kicker: t("Act 05", "المشهد ٠٥"),
      title: t("Rest", "الراحة"),
      head: t("And you get to stop worrying about it.", "وإنت مرتاح."),
      body: t(
        "Monitoring, backups, updates and a human who answers. The point of the whole sequence is this frame.",
        "مراقبة ونسخ احتياطي وتحديثات وحد بيرد عليك. كل اللي فات ده عشان المشهد ده بالظبط."
      ),
    },
  ];

  return (
    <section id="journey" ref={wrapRef} className="film-wrap" dir={isRtl ? "rtl" : "ltr"}>
      <div ref={stageRef} className="film-stage">

        {/* The mark, underneath everything */}
        <div ref={logoRef} className="film-logo" aria-hidden="true">
          <span className="film-logo-layer film-logo-fill" />
          <span className="film-logo-layer film-logo-sweep" />
        </div>

        {/* Act rail — the film's chapter list */}
        <div className="film-rail" aria-hidden="true">
          {acts.map((a, i) => (
            <div key={a.key} className={`film-rail-item ${i === active ? "is-active" : ""}`}>
              <span className="film-rail-dot" />
              <span className="film-rail-label">{a.title}</span>
            </div>
          ))}
        </div>

        {/* Scenes */}
        <div className="film-scenes">
          {acts.map((a, i) => {
            const Icon = a.icon;
            return (
              <div
                key={a.key}
                ref={(el) => { sceneRefs.current[i] = el; }}
                className={`film-scene film-scene-${a.key} ${i === active ? "is-active" : ""}`}
              >
                <div className="film-copy">
                  <span className="film-kicker">
                    <Icon className="w-3.5 h-3.5" />
                    {a.kicker}
                  </span>
                  <h2 className="film-title">{a.title}</h2>
                  <p className="film-head">{a.head}</p>
                  <p className="film-body">{a.body}</p>
                </div>

                <div className="film-visual">
                  {a.key === "design" && <DesignVisual />}
                  {a.key === "build" && <BuildVisual isRtl={isRtl} />}
                  {a.key === "growth" && (
                    <div className="film-growth-mount">
                      <HeroShowcase active={armed ? i === active : undefined} />
                    </div>
                  )}
                  {a.key === "solutions" && <SolutionsVisual />}
                  {a.key === "rest" && <RestVisual />}
                </div>
              </div>
            );
          })}
        </div>

        {/* Playhead */}
        <div className="film-progress" aria-hidden="true">
          <span ref={barRef} className="film-progress-bar" />
        </div>
      </div>
    </section>
  );
}

/* ── Scene visuals ───────────────────────────────────────────────────────
   DOM and CSS only. They animate when their scene carries .is-active, so a
   scene costs nothing while it is off screen.
   ─────────────────────────────────────────────────────────────────────── */

function DesignVisual() {
  return (
    <div className="fv fv-design" aria-hidden="true">
      <span className="fv-grid" />
      <span className="fv-wire fv-wire-1" />
      <span className="fv-wire fv-wire-2" />
      <span className="fv-wire fv-wire-3" />
      <span className="fv-wire fv-wire-4" />
      <span className="fv-cursor" />
    </div>
  );
}

function BuildVisual({ isRtl }: { isRtl: boolean }) {
  const lines = [64, 88, 42, 76, 58, 94, 50];
  return (
    <div className="fv fv-build" aria-hidden="true" dir="ltr">
      <div className="fv-code">
        {lines.map((w, i) => (
          <span
            key={i}
            className="fv-code-line"
            style={{ ["--w" as string]: `${w}%`, ["--d" as string]: `${i * 0.12}s` }}
          />
        ))}
      </div>
      <div className="fv-blocks">
        <span className="fv-block" style={{ ["--d" as string]: "0.2s" }} />
        <span className="fv-block" style={{ ["--d" as string]: "0.45s" }} />
        <span className="fv-block" style={{ ["--d" as string]: "0.7s" }} />
      </div>
      <span className={`fv-weld ${isRtl ? "is-rtl" : ""}`} />
    </div>
  );
}

function SolutionsVisual() {
  return (
    <div className="fv fv-solutions" aria-hidden="true">
      <span className="fv-core" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className="fv-branch"
          style={{ ["--a" as string]: `${i * 60}deg`, ["--d" as string]: `${i * 0.1}s` }}
        >
          <span className="fv-branch-line" />
          <span className="fv-branch-node" />
        </span>
      ))}
    </div>
  );
}

function RestVisual() {
  // The concentric rings went out with the short wordmark: circles around a
  // wide name read as a collar, and the mask behind the act is already doing
  // the framing. The signature reuses the hero's wordmark treatment so the
  // last frame and the first one are visibly the same brand.
  return (
    <div className="fv fv-rest" aria-hidden="true">
      <span className="fv-signature brand-wordmark">DevSmartX</span>
    </div>
  );
}
