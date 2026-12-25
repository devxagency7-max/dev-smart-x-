"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { onIntroDone } from "@/lib/intro";

// ─────────────────────────────────────────────────────────────────────────────
//  The one smooth-scroll instance for the whole site.
//
//  The home page used to run two Lenis instances at once — this one and a
//  second inside the navbar — both listening to the wheel and both writing the
//  scroll position. They fought every frame, which is what made scrolling feel
//  heavy and slow. Everything that needs to scroll programmatically now goes
//  through scrollToSection() below.
// ─────────────────────────────────────────────────────────────────────────────

let lenis: Lenis | null = null;

export function getLenis() {
  return lenis;
}

export function scrollToSection(anchor: string) {
  const el = document.getElementById(anchor.replace(/^#/, ""));
  if (!el) return;
  if (lenis) {
    lenis.scrollTo(el, { offset: anchor === "hero" ? 0 : -72, duration: 1.4 });
  } else {
    el.scrollIntoView({ behavior: "smooth" });
  }
}

export default function ScrollSmoother() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    // Lerp rather than a fixed duration: the page follows the wheel closely
    // (responsive) but still glides to rest (smooth). 0.11 is a little
    // quicker than Lenis' default.
    const instance = new Lenis({
      lerp: 0.11,
      wheelMultiplier: 1.05,
      touchMultiplier: 1.4,
      smoothWheel: true,
    });
    lenis = instance;

    instance.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // While the curtain is up the page is scroll-locked (no scrollbar), so
    // every trigger measured then is measured against a different layout.
    // Re-measure once the curtain has gone and again when the web fonts have
    // settled the text — otherwise the hero fade and the film's acts run
    // hundreds of pixels out of step with the page.
    const remeasure = () => requestAnimationFrame(() => ScrollTrigger.refresh());
    document.fonts?.ready.then(remeasure);
    window.addEventListener("load", remeasure, { once: true });

    // Nothing scrolls while the intro curtain is up.
    instance.stop();
    const releaseIntro = onIntroDone(() => {
      instance.start();
      remeasure();
      window.setTimeout(remeasure, 400);
      const hash = window.location.hash.replace("#", "");
      if (hash) window.setTimeout(() => scrollToSection(hash), 450);
    });

    return () => {
      window.removeEventListener("load", remeasure);
      releaseIntro();
      gsap.ticker.remove(tick);
      instance.destroy();
      lenis = null;
    };
  }, []);

  return null;
}
