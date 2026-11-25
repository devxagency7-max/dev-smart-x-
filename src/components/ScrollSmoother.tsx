"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { onIntroDone } from "@/lib/intro";

export default function ScrollSmoother() {
  useEffect(() => {
    // Disable smooth scrolling inside the admin panel
    if (window.location.pathname.includes("/admin")) return;

    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    // Feed Lenis scroll events into GSAP ScrollTrigger
    lenis.on("scroll", () => {
      ScrollTrigger.update();
    });

    // Tick lenis requests on GSAP tick
    const updateTicker = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(updateTicker);
    gsap.ticker.lagSmoothing(0);

    // Nothing scrolls while the intro curtain is up — the overlay hides the
    // page anyway, and letting a wheel event carry the visitor past the hero
    // before they have seen it is the one way to waste the whole entrance.
    lenis.stop();
    const releaseIntro = onIntroDone(() => lenis.start());

    return () => {
      releaseIntro();
      lenis.destroy();
      gsap.ticker.remove(updateTicker);
    };
  }, []);

  return null;
}
