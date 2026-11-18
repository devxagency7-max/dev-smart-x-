// Ambient colour field behind every page.
//
// Deliberately a server component: no "use client", no hooks, no listeners —
// it ships zero JavaScript. All motion is CSS keyframes on transform/opacity
// only, so the compositor runs it off the main thread (see globals.css).
//
// Replaces the old WebGL core + particle canvas, which cost two GL contexts
// and ~800 animated particles for the same "the page is alive" impression.
export default function AmbientBackdrop() {
  return (
    <div className="ambient-field" aria-hidden="true">
      <span className="ambient-blob ambient-blob-navy" />
      <span className="ambient-blob ambient-blob-electric" />
      <span className="ambient-blob ambient-blob-glow" />
      <span className="ambient-blob ambient-blob-white" />
      <span className="ambient-sheen" />

      {/* The mark itself, held at the threshold of visibility across every
          page — present enough to brand the surface, faint enough that nothing
          set on top of it loses contrast. */}
      <span className="ambient-mark" />

      {/* Four light trails crossing the field — kept deliberately few so they
          read as motion, not as a pattern. */}
      <span className="ambient-line ambient-line-1" />
      <span className="ambient-line ambient-line-2" />
      <span className="ambient-line ambient-line-3" />
      <span className="ambient-line ambient-line-4" />
    </div>
  );
}
