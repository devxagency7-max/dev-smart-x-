"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// ─────────────────────────────────────────────────────────────────────────────
//  The blueprint behind the first two acts (Design → Build).
//
//  A still plate (generated with Higgsfield) sits behind the particle canvas.
//  It fades in as the hero leaves, holds through Design and Build while the
//  camera slowly dollies in, and fades out before Growth, so the particles
//  stay the hero of every act. In Arabic the plate is mirrored so the
//  building stays on the side the figure is drawn on.
//
//  Reduced motion: the plate is never shown.
// ─────────────────────────────────────────────────────────────────────────────

export default function JourneyBackdrop() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const journey = document.getElementById("journey");
    if (!el || !journey) return;

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const img = el.firstElementChild as HTMLElement;
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: journey,
          // From the hero leaving to the end of the Build act (2 of 5 acts).
          start: "top 70%",
          end: () => `top+=${(journey.offsetHeight - window.innerHeight) * 0.46} top`,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });
      tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 })
        .fromTo(img, { scale: 1.12, yPercent: 3 }, { scale: 1, yPercent: 0, duration: 1 }, 0)
        .to(el, { autoAlpha: 0, duration: 0.2 }, 0.8);
    });

    return () => mm.revert();
  }, []);

  return (
    <div className="journey-backdrop" aria-hidden="true">
      <div ref={ref} className="journey-backdrop-stage">
        <div className="journey-backdrop-img" />
      </div>
    </div>
  );
}
