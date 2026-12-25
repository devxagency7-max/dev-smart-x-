// The intro curtain, as far as the rest of the app is concerned.
//
// Anything that wants to wait for the page to actually be visible before it
// starts moving (the hero timeline, Lenis) asks here instead of guessing at a
// delay. Three states are possible at any moment:
//
//   • the curtain is still up        → wait for the event
//   • it has already opened          → run now
//   • there is no intro on this page → run now
//
// The last case matters: routes that never mount <BrandIntro /> must not end
// up with permanently paused animations.
export const INTRO_DONE_EVENT = "devx:intro-done";

export function isIntroDone(): boolean {
  if (typeof document === "undefined") return true;
  const { introDone, introSeen } = document.documentElement.dataset;
  return introDone === "1" || introSeen === "1";
}

/**
 * Runs `cb` once the intro curtain has opened — immediately if it already has,
 * or if this page has no intro at all. Returns an unsubscribe for cleanup.
 */
export function onIntroDone(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  if (isIntroDone() || !document.querySelector(".devx-intro")) {
    cb();
    return () => {};
  }

  window.addEventListener(INTRO_DONE_EVENT, cb, { once: true });
  return () => window.removeEventListener(INTRO_DONE_EVENT, cb);
}
