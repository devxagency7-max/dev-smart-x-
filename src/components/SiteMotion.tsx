"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// ─────────────────────────────────────────────────────────────────────────────
//  The rest of the page, after the film, as the same journey: a building going
//  up one floor at a time.
//
//  • Each section is "placed": it rises from slightly below, tilted a few
//    degrees, and settles flat as it reaches its spot — then lifts gently away
//    as you pass it. Scrubbed against scroll, so it plays backwards when you
//    scroll back up. Small numbers on purpose: it should feel like the page
//    has weight, not like a show.
//  • A floor indicator on the side, like the panel in a lift: one tick per
//    section, a light that rides with you, and the name of the floor you are
//    on. Desktop only, and only once the film is over.
//
//  Reduced motion: nothing is armed and the indicator is not shown.
// ─────────────────────────────────────────────────────────────────────────────

const FLOORS: { id: string; en: string; ar: string }[] = [
  { id: "about", en: "About", ar: "إحنا مين" },
  { id: "solutions", en: "Services", ar: "خدماتنا" },
  { id: "lab", en: "Glimpse", ar: "نبذة" },
  { id: "projects", en: "Work", ar: "شغلنا" },
  { id: "clients", en: "Clients", ar: "عملاءنا" },
  { id: "testimonials", en: "Reviews", ar: "الآراء" },
  { id: "tech-stack", en: "Stack", ar: "التقنيات" },
  { id: "profile", en: "Profile", ar: "ملف الشركة" },
  { id: "contact", en: "Contact", ar: "تواصل" },
];

const toArabicDigits = (s: string) => s.replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);

export default function SiteMotion() {
  const locale = useLocale();
  const isRtl = locale === "ar";
  const [floors, setFloors] = useState<typeof FLOORS>([]);
  const [active, setActive] = useState(-1);
  const [shown, setShown] = useState(false);
  const fillRef = useRef<HTMLSpanElement>(null);

  // ── Sections being placed ──
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const sections = Array.from(document.querySelectorAll<HTMLElement>("main section[id]")).filter(
        (s) => s.id !== "hero" && s.id !== "journey"
      );
      const tweens: gsap.core.Tween[] = [];
      for (const section of sections) {
        const parts = Array.from(section.children).filter(
          // The client ring keeps its own 3D: opacity or a tilt on a parent
          // would flatten it, so it is left alone.
          (c): c is HTMLElement => c instanceof HTMLElement && !c.classList.contains("client-ring-stage") && getComputedStyle(c).position !== "absolute"
        );
        if (!parts.length) continue;
        gsap.set(parts, { transformPerspective: 1400, transformOrigin: "50% 100%" });
        tweens.push(
          gsap.fromTo(
            parts,
            { y: 64, rotationX: 6, scale: 0.97, autoAlpha: 0.35 },
            {
              y: 0, rotationX: 0, scale: 1, autoAlpha: 1, ease: "none",
              scrollTrigger: { trigger: section, start: "top bottom", end: "top 58%", scrub: 0.8 },
            }
          ),
          gsap.to(parts, {
            y: -36, scale: 0.985, autoAlpha: 0.6, ease: "none", immediateRender: false,
            scrollTrigger: { trigger: section, start: "bottom 40%", end: "bottom top", scrub: 0.8 },
          })
        );
      }
      ScrollTrigger.refresh();
      return () => tweens.forEach((t) => t.kill());
    });
    return () => mm.revert();
  }, []);

  // ── Floor indicator ──
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const present = FLOORS.filter((f) => document.getElementById(f.id));
    setFloors(present);
    if (!present.length) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const journey = document.getElementById("journey");
      const first = document.getElementById(present[0].id)!;
      const last = document.getElementById(present[present.length - 1].id)!;
      const startY = first.getBoundingClientRect().top;
      const endY = last.getBoundingClientRect().bottom;
      setShown((journey ? journey.getBoundingClientRect().bottom < vh * 0.6 : startY < vh * 0.6) && endY > vh * 0.3);

      // Floor = the last section whose top has passed 45% of the screen.
      let idx = -1;
      present.forEach((f, i) => {
        const el = document.getElementById(f.id);
        if (el && el.getBoundingClientRect().top < vh * 0.45) idx = i;
      });
      setActive(idx);

      // The light travels continuously between ticks.
      if (fillRef.current) {
        let pos = 0;
        if (idx >= 0) {
          const el = document.getElementById(present[idx].id)!;
          const r = el.getBoundingClientRect();
          const within = Math.min(1, Math.max(0, (vh * 0.45 - r.top) / Math.max(1, r.height)));
          pos = Math.min(1, (idx + within) / Math.max(1, present.length - 1));
        }
        fillRef.current.style.transform = `scaleY(${pos})`;
      }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  if (!floors.length) return null;

  return (
    <nav className={`floor-panel ${shown ? "is-shown" : ""}`} aria-hidden="true">
      <span className="floor-shaft">
        <span ref={fillRef} className="floor-shaft-fill" />
      </span>
      {floors.map((f, i) => {
        const num = String(i + 1).padStart(2, "0");
        return (
          <span
            key={f.id}
            className={`floor-stop ${i === active ? "is-active" : ""} ${i < active ? "is-passed" : ""}`}
            style={{ top: `${(i / Math.max(1, floors.length - 1)) * 100}%` }}
          >
            <span className="floor-dot" />
            <span className="floor-label">
              <b>{isRtl ? toArabicDigits(num) : num}</b> {isRtl ? f.ar : f.en}
            </span>
          </span>
        );
      })}
    </nav>
  );
}
