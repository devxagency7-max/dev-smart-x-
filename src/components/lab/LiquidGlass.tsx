"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

// ─────────────────────────────────────────────────────────────────────────────
//  Liquid glass: a pane that bends what is behind it at the rim, like a thick
//  drop of water. Chromium can run an SVG displacement map as a backdrop
//  filter; other browsers get a clean frosted pane from the same CSS class.
// ─────────────────────────────────────────────────────────────────────────────

const cache = new Map<string, string>();

function lensMap(w: number, h: number, r: number, rim: number) {
  const key = `${w}x${h}x${r}x${rim}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d")!, img = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    // signed distance to the rounded rectangle, and its outward direction
    const px = x + 0.5 - w / 2, py = y + 0.5 - h / 2;
    const qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r);
    const ox = Math.max(qx, 0), oy = Math.max(qy, 0), len = Math.hypot(ox, oy);
    const depth = -(len + Math.min(Math.max(qx, qy), 0) - r);
    let nx = 0, ny = 0;
    if (len > 0) { nx = (ox / len) * Math.sign(px); ny = (oy / len) * Math.sign(py); }
    else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py);
    const t = Math.min(1, Math.max(0, 1 - depth / rim));
    const k = t * t * t;
    const i = (y * w + x) * 4;
    img.data[i] = 128 - nx * k * 127; img.data[i + 1] = 128 - ny * k * 127; img.data[i + 2] = 128; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const url = c.toDataURL();
  cache.set(key, url);
  return url;
}

export default function LiquidGlass({ children, className = "", radius = 28, rim = 22, bend = 64, as: Tag = "div", ...rest }: {
  children: ReactNode; className?: string; radius?: number; rim?: number; bend?: number; as?: "div" | "nav" | "section";
} & React.HTMLAttributes<HTMLElement>) {
  const id = `lg${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const ref = useRef<HTMLDivElement>(null);
  const [lens, setLens] = useState<{ w: number; h: number; url: string } | null>(null);

  useEffect(() => {
    if (!("chrome" in window) || !/Chrome\//.test(navigator.userAgent)) return;
    const el = ref.current!;
    const ro = new ResizeObserver(() => {
      const w = el.offsetWidth, h = el.offsetHeight;
      if (w && h) setLens({ w, h, url: lensMap(w, h, Math.min(radius, w / 2, h / 2), rim) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [radius, rim]);

  return (
    <Tag ref={ref} className={`lg ${className}`} style={{ borderRadius: radius }} {...rest}>
      {lens && (
        <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
          <filter id={id} x="0" y="0" width={lens.w} height={lens.h} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feImage href={lens.url} x="0" y="0" width={lens.w} height={lens.h} result="map" preserveAspectRatio="none" />
            <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="soft" />
            <feDisplacementMap in="soft" in2="map" scale={bend} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      )}
      <span className="lg-pane" aria-hidden="true" style={lens ? { backdropFilter: `url(#${id}) saturate(1.5)` } : undefined} />
      {children}
    </Tag>
  );
}
