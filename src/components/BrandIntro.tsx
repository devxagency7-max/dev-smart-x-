"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { INTRO_DONE_EVENT } from "@/lib/intro";

// The first two and a half seconds of a visit.
//
// Beat sheet — every timing below is mirrored by an animation-delay in the
// `.devx-intro` block of globals.css, so the two must be changed together:
//
//   0.00s  a hairline of light strikes across the middle of a black field
//   0.38s  the mark opens out of that hairline, like a shutter
//   1.05s  current runs across it; the wordmark tracks in underneath
//   1.25s  the meter and the readout appear
//   2.50s  the field splits and hands the page over (REVEAL)
//
// The hold is a floor, not a fixed length: the curtain will not open until
// the logo and the webfonts are actually in, up to READY_GRACE_MS past the
// floor — after that it opens regardless, because a stuck splash screen is
// worse than an unstyled first frame.
//
// The markup is server-rendered, so the black field is painted in the very
// first frame of HTML rather than appearing after hydration. Everything that
// moves is a CSS keyframe on transform / opacity / background-position /
// clip-path; the only JS here is the phase flip and the honest counter.
const HOLD_MS = 2500;
const READY_GRACE_MS = 1100;
const REVEAL_MS = 1300;

// Reduced motion gets the same scene, held briefly and cross-faded out.
const REDUCED_HOLD_MS = 700;
const REDUCED_REVEAL_MS = 360;

const MARK_SRC = "/logo.webp";

// The full curtain plays once per browser session. Later page loads in the
// same session skip it: this runs in <head> before first paint and marks the
// document, and the CSS hides the overlay for a marked document, so a repeat
// visitor never sees (or waits for) the curtain at all.
export const INTRO_SESSION_KEY = "devx-intro-seen";
export const INTRO_SEEN_SCRIPT = `try{if(sessionStorage.getItem("${INTRO_SESSION_KEY}")){document.documentElement.dataset.introSeen="1"}}catch(e){}`;

export default function BrandIntro() {
  const locale = useLocale();
  const isRtl = locale === "ar";

  const [gone, setGone] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const openedRef = useRef(false);
  // Set by the effect so the Skip button and Escape share one code path with
  // the timer, rather than each re-implementing the handover.
  const openRef = useRef<() => void>(() => {});

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const skip = document.documentElement.dataset.introSeen === "1";
    try { sessionStorage.setItem(INTRO_SESSION_KEY, "1"); } catch { /* private mode */ }

    if (skip) {
      document.documentElement.dataset.introDone = "1";
      document.getElementById("site-shell")?.classList.add("is-settled");
      window.dispatchEvent(new Event(INTRO_DONE_EVENT));
      setGone(true);
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hold = reduced ? REDUCED_HOLD_MS : HOLD_MS;
    const reveal = reduced ? REDUCED_REVEAL_MS : REVEAL_MS;
    const deadline = hold + READY_GRACE_MS;

    let raf = 0;
    let finishTimer = 0;
    let assetsReady = false;
    const start = performance.now();

    // What the counter is actually counting: the mark being decodable and the
    // brand faces being swapped in. Both resolve on failure too — a missing
    // asset must not hold the page hostage.
    const markReady = new Promise<void>((resolve) => {
      const img = new Image();
      img.onload = () => resolve();
      img.onerror = () => resolve();
      img.src = MARK_SRC;
    });
    const fontsReady = document.fonts
      ? document.fonts.ready.then(() => undefined)
      : Promise.resolve();

    void Promise.all([markReady, fontsReady]).then(() => {
      assetsReady = true;
    });

    const finish = () => {
      document.documentElement.dataset.introDone = "1";
      document.getElementById("site-shell")?.classList.add("is-settled");
      window.dispatchEvent(new Event(INTRO_DONE_EVENT));
      setGone(true);
    };

    const open = () => {
      if (openedRef.current) return;
      openedRef.current = true;
      cancelAnimationFrame(raf);
      if (counterRef.current) counterRef.current.textContent = "100";
      root.dataset.phase = "reveal";
      finishTimer = window.setTimeout(finish, reveal);
    };

    const tick = (now: number) => {
      const elapsed = now - start;
      if (elapsed >= deadline) assetsReady = true;

      // The bar tracks the slower of the two: the beat, and the loading. It
      // parks just short of full while anything is still outstanding, so the
      // number never claims to be done before the page is.
      const byTime = Math.min(1, elapsed / hold);
      const value = assetsReady ? byTime : Math.min(byTime, 0.96);

      if (counterRef.current) {
        counterRef.current.textContent = String(Math.round(value * 100)).padStart(3, "0");
      }

      if (value >= 1) {
        open();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    openRef.current = open;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") open();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(finishTimer);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  if (gone) return null;

  return (
    <div
      ref={rootRef}
      className="devx-intro"
      data-phase="hold"
      role="status"
      aria-live="polite"
      aria-label={isRtl ? "جارٍ فتح موقع ديف سمارت إكس" : "Opening Dev SmartX"}
    >
      {/* Without script the overlay must never exist — it would hide the site. */}
      <noscript
        dangerouslySetInnerHTML={{
          __html:
            "<style>.devx-intro{display:none!important}" +
            "#site-shell{transform:none!important;filter:none!important}" +
            "html{overflow:auto!important}</style>",
        }}
      />

      {/* The curtain: two halves of the black field that part at the seam. */}
      <span className="di-panel di-panel-a" aria-hidden="true" />
      <span className="di-panel di-panel-b" aria-hidden="true" />

      {/* Everything behind the mark. Fades out as one on reveal. */}
      <div className="di-stage" aria-hidden="true">
        <span className="di-grid" />
        <span className="di-bloom" />
        <span className="di-ring di-ring-1" />
        <span className="di-ring di-ring-2" />
        <span className="di-ring di-ring-3" />
        <span className="di-seam" />
        <span className="di-scan" />
        <span className="di-vignette" />
        <span className="di-grain" />
      </div>

      {/* The mark and its readout. Also fades and pushes forward on reveal. */}
      <div className="di-core">
        <span className="di-mark">
          <span className="di-mark-inner">
            <span className="di-mark-img" />
            <span className="di-mark-shine" />
            <span className="di-mark-flare" />
          </span>
        </span>

        <span className="di-word">Dev SmartX</span>

        <span className="di-meter">
          <span className="di-meter-fill" />
        </span>

        <span className="di-readout">
          <span className="di-readout-label">{isRtl ? "جارٍ التهيئة" : "Initialising"}</span>
          <span className="di-readout-value" ref={counterRef}>
            000
          </span>
        </span>
      </div>

      <button type="button" className="di-skip" onClick={() => openRef.current()}>
        {isRtl ? "تخطّي" : "Skip"}
      </button>
    </div>
  );
}
