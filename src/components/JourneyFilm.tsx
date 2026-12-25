"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PenTool, Code2, TrendingUp, Workflow, ShieldCheck, ArrowRight } from "lucide-react";
import { scrollToSection } from "@/components/ScrollSmoother";

// ─────────────────────────────────────────────────────────────────────────────
//  The film — the scroll bar is the playhead.
//
//  A tall wrapper holds a sticky stage; the five acts are laid on top of each
//  other and their copy is scrubbed against scroll. The pictures are not in
//  this component: <StoryField /> draws them on one canvas behind the hero and
//  the film, so the figure of each act grows out of the one before it.
//
//  The old cut was "hold 70%, cross-fade 30%", which read as five separate
//  slides with a pause on each. Here every act is only briefly at rest: its
//  copy starts leaving almost as soon as it has landed, while the next is
//  already on its way in, so the sequence plays as one continuous shot.
//
//  Reduced motion: matchMedia never arms the timeline and the base CSS lays
//  the acts out as an ordinary stacked list.
// ─────────────────────────────────────────────────────────────────────────────

const ACT_COUNT = 5;

export default function JourneyFilm() {
  const locale = useLocale();
  const isRtl = locale === "ar";

  const wrapRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const sceneRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const scenes = sceneRefs.current.filter(Boolean) as HTMLDivElement[];
      if (scenes.length !== ACT_COUNT || !wrapRef.current) return;

      const parts = (el: HTMLElement) => el.querySelectorAll<HTMLElement>("[data-film-part]");

      gsap.set(scenes, { autoAlpha: 1 });
      scenes.forEach((el, i) => {
        if (i > 0) gsap.set(parts(el), { autoAlpha: 0, y: 46, filter: "blur(8px)" });
      });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: wrapRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.9,
          onUpdate: (self) => {
            const i = Math.round(self.progress * (ACT_COUNT - 1));
            setActive((prev) => (prev === i ? prev : i));
            if (barRef.current) gsap.set(barRef.current, { scaleX: self.progress });
          },
        },
      });

      // Act i is fully on screen at time i (0…4). Copy arrives over the 0.45
      // before that and starts leaving 0.12 after — so there is always
      // something in motion, and the parts inside an act stagger like a
      // camera move rather than a slide change.
      scenes.forEach((el, i) => {
        const p = parts(el);
        if (i > 0) {
          tl.to(p, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.4, stagger: 0.035, ease: "power2.out" }, i - 0.46);
        }
        if (i < ACT_COUNT - 1) {
          // Leaves once the figure behind it starts to move (StoryField holds
          // each figure for the first 18% of the next step).
          tl.to(p, { autoAlpha: 0, y: -46, filter: "blur(8px)", duration: 0.3, stagger: 0.03, ease: "power2.in" }, i + 0.2);
        }
      });
      tl.to({}, { duration: 0.01 }, ACT_COUNT - 1);

      return () => tl.kill();
    });

    return () => mm.revert();
  }, []);

  const t = (en: string, ar: string) => (isRtl ? ar : en);

  const acts = [
    {
      key: "design",
      icon: PenTool,
      kicker: t("Act 01", "المشهد ٠١"),
      title: t("Design", "التصميم"),
      head: t("We map your work before we write code.", "بنرسم شغلك قبل ما نكتب سطر كود."),
      body: t(
        "Screens, roles, data and the path one order takes from start to finish — on paper first. You approve the blueprint, not a surprise.",
        "الشاشات والصلاحيات والبيانات ورحلة الطلب من أوله لآخره — على الورق الأول. بتوافق على المخطط، مش على مفاجأة."
      ),
    },
    {
      key: "build",
      icon: Code2,
      kicker: t("Act 02", "المشهد ٠٢"),
      title: t("Build", "البناء"),
      head: t("Then we build it — in steps you can see.", "وبعدين بنبنيه — على مراحل إنت شايفها."),
      body: t(
        "Tested, reviewed and delivered in stages you can try yourself. No black box, no months of silence before a demo.",
        "مختبَر ومتراجَع وبيتسلّم على مراحل تجربها بنفسك. مفيش صندوق مقفول ولا شهور سكوت قبل ما تشوف حاجة."
      ),
    },
    {
      key: "growth",
      icon: TrendingUp,
      kicker: t("Act 03", "المشهد ٠٣"),
      title: t("Growth", "النمو"),
      head: t("Your numbers start moving.", "والأرقام تبدأ تتحرك."),
      body: t(
        "Orders, cases, stock and revenue on one live dashboard — at the desk and on the phone. The system stops being a cost and starts paying back.",
        "الطلبات والحالات والمخزون والإيرادات على لوحة واحدة لحظية — على المكتب وعلى الموبايل. النظام يبطل يبقى تكلفة ويبدأ يرجّع."
      ),
    },
    {
      key: "solutions",
      icon: Workflow,
      kicker: t("Act 04", "المشهد ٠٤"),
      title: t("Connect", "الربط"),
      head: t("Web, mobile and AI — one connected system.", "ويب وموبايل وذكاء اصطناعي — نظام واحد مترابط."),
      body: t(
        "Your store, your app, your dashboard, your Telegram and WhatsApp bots — all growing from the same core instead of four tools that don't talk.",
        "المتجر والتطبيق ولوحة التحكم وبوتات تليجرام وواتساب — كلها طالعة من نفس القلب، مش أربع أدوات مش بتكلم بعض."
      ),
    },
    {
      key: "rest",
      icon: ShieldCheck,
      kicker: t("Act 05", "المشهد ٠٥"),
      title: t("Rest easy", "وإنت مرتاح"),
      head: t("We stay with you after launch.", "وإحنا معاك بعد التسليم."),
      body: t(
        "Monitoring, backups, updates and a real person who answers. The whole film was for this frame — and it starts with one message.",
        "مراقبة ونسخ احتياطي وتحديثات وحد بيرد عليك فعلاً. كل اللي فات كان علشان المشهد ده — وبيبدأ برسالة واحدة."
      ),
    },
  ];

  return (
    <section id="journey" ref={wrapRef} className="film-wrap" dir={isRtl ? "rtl" : "ltr"}>
      <div className="film-stage">
        {/* Act rail — the film's chapter list */}
        <div className="film-rail" aria-hidden="true">
          {acts.map((a, i) => (
            <div key={a.key} className={`film-rail-item ${i === active ? "is-active" : ""}`}>
              <span className="film-rail-dot" />
              <span className="film-rail-label">{a.title}</span>
            </div>
          ))}
        </div>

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
                  <span className="film-kicker" data-film-part>
                    <Icon className="w-3.5 h-3.5" />
                    {a.kicker}
                  </span>
                  <h2 className="film-title" data-film-part>{a.title}</h2>
                  <p className="film-head" data-film-part>{a.head}</p>
                  <p className="film-body" data-film-part>{a.body}</p>
                  {a.key === "rest" && (
                    <div className="film-cta" data-film-part>
                      <button
                        type="button"
                        onClick={() => scrollToSection("contact")}
                        className="group px-7 py-3.5 rounded-full font-bold text-sm bg-brand-blue-electric text-white hover:bg-brand-blue-glow hover:text-brand-navy shadow-[0_0_25px_rgba(47,111,228,0.35)] transition-all duration-300 flex items-center gap-2 cursor-pointer"
                      >
                        <span>{t("Start your project", "ابدأ مشروعك")}</span>
                        <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                      </button>
                      <button
                        type="button"
                        onClick={() => scrollToSection("projects")}
                        className="px-7 py-3.5 rounded-full font-bold text-sm border border-white/12 bg-white/[0.03] backdrop-blur-md text-white/80 hover:text-brand-blue-glow hover:border-brand-blue-electric/40 transition-all duration-300 cursor-pointer"
                      >
                        {t("See our work", "شوف شغلنا")}
                      </button>
                    </div>
                  )}
                </div>
                {/* Holds the column the canvas figure is drawn in. */}
                <div className="film-visual" aria-hidden="true" />
              </div>
            );
          })}
        </div>

        <div className="film-progress" aria-hidden="true">
          <span ref={barRef} className="film-progress-bar" />
        </div>
      </div>
    </section>
  );
}
