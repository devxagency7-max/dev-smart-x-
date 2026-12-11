// The logo, alive, behind the page.
//
// The mark is a PNG of white line-art (brain + circuit traces + DEVX), so it
// carries its own alpha channel — which makes it usable directly as a CSS
// mask. Every layer below is the same mask over a different animated paint:
//
//   bf-base   a dim steady fill, so the mark always reads
//   bf-sweep  a gradient band travelling across it — light running the traces
//   bf-pulse  a slow breath on the glow
//
// No canvas, no SVG path extraction, no JS. Deliberately a server component:
// it ships zero bytes of script. All motion is background-position / opacity /
// transform, which the compositor owns.
export default function BrandFrame({
  className = "",
  withBrackets = true,
}: {
  className?: string;
  withBrackets?: boolean;
}) {
  return (
    <div className={`brand-frame ${className}`} aria-hidden="true">
      <div className="bf-mark">
        <span className="bf-layer bf-base" />
        <span className="bf-layer bf-sweep" />
        <span className="bf-layer bf-pulse" />
      </div>

      {withBrackets && (
        <>
          <span className="bf-bracket bf-bracket-tl" />
          <span className="bf-bracket bf-bracket-tr" />
          <span className="bf-bracket bf-bracket-bl" />
          <span className="bf-bracket bf-bracket-br" />
        </>
      )}
    </div>
  );
}
