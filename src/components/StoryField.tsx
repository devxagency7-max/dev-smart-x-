"use client";

import { useEffect, useRef } from "react";

// ─────────────────────────────────────────────────────────────────────────────
//  The story field — one continuous shot from the hero to the end of the film.
//
//  A single canvas of particles sits behind the hero and the five acts. The
//  same particles never leave: as the page scrolls they flow from one figure
//  into the next, so the opening and the closing frame are visibly the same
//  material —
//
//      hex field (hero) → wireframe (Design) → code (Build)
//      → chart (Growth) → network (Solutions) → the DevX mark (Rest)
//
//  Mechanics
//  • Scroll is read from the DOM every frame (#hero and #journey rects) and
//    eased towards, so wheel steps never show as jumps.
//  • Each figure is a list of points sorted by angle around its centre. With
//    both ends of a morph sorted the same way, particle i travels to a point
//    at roughly the same angle — the swarm turns into the next figure instead
//    of exploding and re-forming.
//  • Every particle has its own small delay and an arc offset, so a morph
//    reads as a current rather than a straight-line tween.
//  • A slow camera yaw and depth per point give it parallax without WebGL.
//
//  Cost: ~800–1500 fillRects a frame on a 2D canvas, drawn only while the
//  story is on screen and the tab is visible. Reduced-motion visitors get no
//  canvas at all; the acts fall back to a plain stacked list.
// ─────────────────────────────────────────────────────────────────────────────

type Pt = [number, number, number]; // x, y, z (px, relative to the frame)

const PALETTE = ["#5FA8FF", "#2F6FE4", "#9CC8FF", "#FFFFFF"];
const PALETTE_WEIGHTS = [0.46, 0.3, 0.17, 0.07];
const BARS = [0.38, 0.52, 0.44, 0.67, 0.58, 0.79, 0.71, 0.88, 0.96];

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// Deterministic PRNG so a resize re-lays the same figures, not new ones.
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s += 0x6d2b79f5;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Spreads `count` points evenly along a list of segments. */
function alongSegments(segs: [number, number, number, number][], count: number, r: () => number, jitter: number): Pt[] {
  const lens = segs.map(([x1, y1, x2, y2]) => Math.hypot(x2 - x1, y2 - y1));
  const total = lens.reduce((a, b) => a + b, 0) || 1;
  const out: Pt[] = [];
  segs.forEach(([x1, y1, x2, y2], i) => {
    const n = Math.max(1, Math.round((lens[i] / total) * count));
    for (let k = 0; k < n; k++) {
      const t = (k + r() * 0.6) / n;
      out.push([x1 + (x2 - x1) * t + (r() - 0.5) * jitter, y1 + (y2 - y1) * t + (r() - 0.5) * jitter, 0]);
    }
  });
  return out;
}

function rectSegs(x: number, y: number, w: number, h: number): [number, number, number, number][] {
  return [[x, y, x + w, y], [x + w, y, x + w, y + h], [x + w, y + h, x, y + h], [x, y + h, x, y]];
}

function fillRect(x: number, y: number, w: number, h: number, count: number, r: () => number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < count; i++) out.push([x + r() * w, y + r() * h, 0]);
  return out;
}

function ring(cx: number, cy: number, rad: number, count: number, r: () => number, width = 0): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + r() * 0.05;
    const rr = rad + (r() - 0.5) * width;
    out.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 0]);
  }
  return out;
}

/** Brings any point list to exactly n points, sorted by angle round (cx, cy). */
function finalize(pts: Pt[], n: number, cx: number, cy: number, depth: number, r: () => number): Float32Array {
  const list = pts.slice();
  if (!list.length) list.push([cx, cy, 0]);
  while (list.length < n) {
    const p = list[Math.floor(r() * list.length)];
    list.push([p[0] + (r() - 0.5) * 3, p[1] + (r() - 0.5) * 3, 0]);
  }
  // Keep an even spread when there are too many: take every k-th.
  let pick = list;
  if (list.length > n) {
    pick = [];
    const step = list.length / n;
    for (let i = 0; i < n; i++) pick.push(list[Math.floor(i * step)]);
  }
  pick.sort((a, b) => Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx));
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    out[i * 3] = pick[i][0];
    out[i * 3 + 1] = pick[i][1];
    out[i * 3 + 2] = (r() - 0.5) * depth;
  }
  return out;
}

interface Layout {
  w: number;
  h: number;
  wide: boolean;
  cx: number; // stage centre (where acts 1-4 draw)
  cy: number;
  R: number;
}

function layoutFor(w: number, h: number, rtl: boolean): Layout {
  const wide = w >= 1024;
  if (wide) {
    return { w, h, wide, cx: rtl ? w * 0.29 : w * 0.71, cy: h * 0.52, R: Math.min(w * 0.18, h * 0.32) };
  }
  return { w, h, wide, cx: w * 0.5, cy: h * 0.73, R: Math.min(w * 0.36, h * 0.15) };
}

// ── The six figures ──────────────────────────────────────────────────────

function hexField(L: Layout, n: number, r: () => number): Float32Array {
  const a = Math.max(28, Math.min(L.w, 1600) / (L.wide ? 34 : 13)); // hex radius
  const hw = Math.sqrt(3) * a; // column step
  const vh = 1.5 * a; // row step
  const segs: [number, number, number, number][] = [];
  const seen = new Set<string>();
  const key = (x: number, y: number) => `${Math.round(x)}:${Math.round(y)}`;
  for (let row = -1; row * vh < L.h + a * 2; row++) {
    for (let col = -1; col * hw < L.w + hw; col++) {
      const cx = col * hw + (row % 2 ? hw / 2 : 0);
      const cy = row * vh;
      const v: [number, number][] = [];
      for (let k = 0; k < 6; k++) {
        const ang = (Math.PI / 3) * k + Math.PI / 6;
        v.push([cx + a * Math.cos(ang), cy + a * Math.sin(ang)]);
      }
      for (let k = 0; k < 6; k++) {
        const [x1, y1] = v[k];
        const [x2, y2] = v[(k + 1) % 6];
        const id = [key(x1, y1), key(x2, y2)].sort().join("|");
        if (seen.has(id)) continue;
        seen.add(id);
        segs.push([x1, y1, x2, y2]);
      }
    }
  }
  return finalize(alongSegments(segs, n, r, 0.8), n, L.w / 2, L.h / 2, L.R * 0.6, r);
}

function designFigure(L: Layout, n: number, r: () => number): Float32Array {
  const W = L.R * 2.3, H = L.R * 1.65;
  const x0 = L.cx - W / 2, y0 = L.cy - H / 2;
  const box = (x: number, y: number, w: number, h: number) => rectSegs(x0 + x * W, y0 + y * H, w * W, h * H);
  const frames = [
    ...box(0.02, 0.04, 0.42, 0.34),
    ...box(0.5, 0.04, 0.48, 0.18),
    ...box(0.5, 0.28, 0.48, 0.68),
    ...box(0.02, 0.44, 0.42, 0.52),
  ];
  const lines: [number, number, number, number][] = [
    [x0 + 0.56 * W, y0 + 0.38 * H, x0 + 0.86 * W, y0 + 0.38 * H],
    [x0 + 0.56 * W, y0 + 0.46 * H, x0 + 0.92 * W, y0 + 0.46 * H],
    [x0 + 0.56 * W, y0 + 0.54 * H, x0 + 0.78 * W, y0 + 0.54 * H],
    [x0 + 0.08 * W, y0 + 0.14 * H, x0 + 0.3 * W, y0 + 0.14 * H],
  ];
  const pts = [
    ...alongSegments(frames, Math.round(n * 0.74), r, 1.2),
    ...alongSegments(lines, Math.round(n * 0.16), r, 1.2),
    ...ring(x0 + 0.74 * W, y0 + 0.76 * H, L.R * 0.07, Math.round(n * 0.1), r, L.R * 0.05),
  ];
  return finalize(pts, n, L.cx, L.cy, L.R * 0.35, r);
}

function buildFigure(L: Layout, n: number, r: () => number): Float32Array {
  const widths = [0.55, 0.82, 0.4, 0.7, 0.5, 0.92, 0.46, 0.64];
  const indent = [0, 1, 2, 2, 1, 2, 1, 0];
  const left = L.cx - L.R * 1.15;
  const top = L.cy - L.R * 0.78;
  const step = L.R * 0.21;
  const thick = Math.max(3, L.R * 0.05);
  const pts: Pt[] = [];
  widths.forEach((w, i) => {
    pts.push(...fillRect(left + indent[i] * L.R * 0.14, top + i * step, w * L.R * 1.25, thick, Math.round((n * 0.66) / widths.length), r));
  });
  // Three blocks stacking up on the far side — the parts being assembled.
  const bx = L.cx + L.R * 0.52, bw = L.R * 0.6, bh = L.R * 0.36;
  const blocks = [0, 1, 2].flatMap((k) => rectSegs(bx, L.cy - L.R * 0.62 + k * (bh + L.R * 0.1), bw, bh));
  pts.push(...alongSegments(blocks, Math.round(n * 0.34), r, 1));
  return finalize(pts, n, L.cx, L.cy, L.R * 0.35, r);
}

function growthFigure(L: Layout, n: number, r: () => number): Float32Array {
  const bw = L.R * 0.17, gap = L.R * 0.08;
  const total = BARS.length * bw + (BARS.length - 1) * gap;
  const x0 = L.cx - total / 2;
  const base = L.cy + L.R * 0.72;
  const maxH = L.R * 1.45;
  const pts: Pt[] = [];
  const tops: [number, number][] = [];
  BARS.forEach((b, i) => {
    const x = x0 + i * (bw + gap);
    const hgt = b * maxH;
    pts.push(...fillRect(x, base - hgt, bw, hgt, Math.round((n * 0.62) * (b / BARS.reduce((a, c) => a + c, 0))), r));
    tops.push([x + bw / 2, base - hgt - L.R * 0.14]);
  });
  const trend: [number, number, number, number][] = [];
  for (let i = 0; i < tops.length - 1; i++) trend.push([tops[i][0], tops[i][1], tops[i + 1][0], tops[i + 1][1]]);
  pts.push(...alongSegments(trend, Math.round(n * 0.24), r, 1));
  pts.push(...alongSegments([[x0 - L.R * 0.1, base + 4, x0 + total + L.R * 0.1, base + 4]], Math.round(n * 0.14), r, 1));
  return finalize(pts, n, L.cx, L.cy, L.R * 0.35, r);
}

function solutionsFigure(L: Layout, n: number, r: () => number): Float32Array {
  const pts: Pt[] = [];
  pts.push(...ring(L.cx, L.cy, L.R * 0.24, Math.round(n * 0.18), r, L.R * 0.06));
  pts.push(...ring(L.cx, L.cy, L.R * 0.1, Math.round(n * 0.06), r, L.R * 0.08));
  const branches: [number, number, number, number][] = [];
  for (let k = 0; k < 6; k++) {
    const ang = (Math.PI / 3) * k - Math.PI / 2;
    const c = Math.cos(ang), s = Math.sin(ang);
    branches.push([L.cx + c * L.R * 0.32, L.cy + s * L.R * 0.32, L.cx + c * L.R * 0.86, L.cy + s * L.R * 0.86]);
    pts.push(...ring(L.cx + c * L.R, L.cy + s * L.R, L.R * 0.12, Math.round(n * 0.055), r, L.R * 0.03));
  }
  pts.push(...alongSegments(branches, Math.round(n * 0.3), r, 1));
  pts.push(...ring(L.cx, L.cy, L.R * 1.3, Math.round(n * 0.13), r, 2));
  return finalize(pts, n, L.cx, L.cy, L.R * 0.35, r);
}

function markFigure(L: Layout, n: number, r: () => number, mask: { w: number; h: number; pts: [number, number][] } | null): Float32Array {
  // Upper part of the stage: the closing copy sits underneath it.
  const cx = L.w / 2, cy = L.h * (L.wide ? 0.34 : 0.3);
  if (!mask || !mask.pts.length) {
    // Until the artwork has loaded: a bold X, which is what the mark is.
    const s = Math.min(L.w * 0.32, L.h * 0.3);
    const segs: [number, number, number, number][] = [[cx - s, cy - s * 0.8, cx + s, cy + s * 0.8], [cx + s, cy - s * 0.8, cx - s, cy + s * 0.8]];
    return finalize(alongSegments(segs, n, r, s * 0.18), n, cx, cy, s * 0.3, r);
  }
  const width = L.wide ? Math.min(L.w * 0.5, 720) : L.w * 0.9;
  const scale = width / mask.w;
  const pts: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const [mx, my] = mask.pts[Math.floor(r() * mask.pts.length)];
    pts.push([cx + (mx - mask.w / 2 + (r() - 0.5)) * scale, cy + (my - mask.h / 2 + (r() - 0.5)) * scale, 0]);
  }
  return finalize(pts, n, cx, cy, width * 0.12, r);
}

/** Samples the opaque pixels of the brand mark once. */
function loadMask(src: string): Promise<{ w: number; h: number; pts: [number, number][] } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const w = 320;
      const h = Math.round((img.naturalHeight / img.naturalWidth) * w) || 126;
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      if (!ctx) return resolve(null);
      ctx.drawImage(img, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h).data;
      const pts: [number, number][] = [];
      for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) if (data[(y * w + x) * 4 + 3] > 140) pts.push([x, y]);
      resolve({ w, h, pts });
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

// ── Component ────────────────────────────────────────────────────────────

export default function StoryField() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rtl = document.documentElement.dir === "rtl";
    const lowPower = (navigator.hardwareConcurrency || 8) <= 4;

    let N = 0;
    let L: Layout = layoutFor(window.innerWidth, window.innerHeight, rtl);
    let shapes: Float32Array[] = [];
    let delay = new Float32Array(0);
    let arc = new Float32Array(0);
    let phase = new Float32Array(0);
    let size = new Float32Array(0);
    let buckets: number[][] = [];
    let mask: Awaited<ReturnType<typeof loadMask>> = null;
    let dpr = 1;

    const build = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      L = layoutFor(w, h, rtl);
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.height = `${h}px`;

      const target = Math.round((L.wide ? 1500 : 820) * (lowPower ? 0.65 : 1));
      if (target !== N) {
        N = target;
        const r = rng(7);
        delay = new Float32Array(N);
        arc = new Float32Array(N);
        phase = new Float32Array(N);
        size = new Float32Array(N);
        buckets = PALETTE.map(() => []);
        for (let i = 0; i < N; i++) {
          delay[i] = r() * 0.38;
          arc[i] = (r() - 0.5) * 2;
          phase[i] = r() * Math.PI * 2;
          size[i] = 0.75 + r() * 0.9;
          let pick = r(), c = 0;
          while (c < PALETTE_WEIGHTS.length - 1 && pick > PALETTE_WEIGHTS[c]) pick -= PALETTE_WEIGHTS[c++];
          buckets[c].push(i);
        }
      }
      const r = rng(11);
      shapes = [
        hexField(L, N, r),
        designFigure(L, N, r),
        buildFigure(L, N, r),
        growthFigure(L, N, r),
        solutionsFigure(L, N, r),
        markFigure(L, N, r, mask),
      ];
    };

    build();
    void loadMask("/logo-mark.webp").then((m) => {
      mask = m;
      if (m) shapes[5] = markFigure(L, N, rng(13), m);
    });

    // ── Scroll → story position (0 = hero … 5 = the mark) ──
    const hero = document.getElementById("hero");
    const journey = document.getElementById("journey");
    const acts = 4;
    const target = () => {
      const vh = window.innerHeight;
      const jr = journey?.getBoundingClientRect();
      if (jr && jr.top <= 0) {
        const j = clamp(-jr.top / Math.max(1, jr.height - vh));
        return 1 + j * acts;
      }
      const hr = hero?.getBoundingClientRect();
      if (!hr) return 0;
      return clamp(-hr.top / Math.max(1, hr.height));
    };

    let s = target();
    const mouse = { x: -9999, y: -9999, active: 0 };
    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let raf = 0;
    let running = false;
    let last = performance.now();

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const time = now / 1000;

      // Ease towards the scroll position — frame-rate independent.
      const goal = target();
      s += (goal - s) * (1 - Math.exp(-dt * 7));
      if (Math.abs(goal - s) < 0.0005) s = goal;

      const k = Math.min(4, Math.floor(s));
      const f = clamp(s - k);
      const A = shapes[k];
      const B = shapes[k + 1];

      // Camera: a slow yaw through the film plus a touch of pointer parallax.
      const inHero = s < 1;
      mouse.active += ((inHero && mouse.x > -999 ? 1 : 0) - mouse.active) * (1 - Math.exp(-dt * 4));
      const px = L.wide && mouse.x > -999 ? (mouse.x / L.w - 0.5) : 0;
      const yaw = Math.sin(s * 1.15 + time * 0.12) * 0.16 + px * 0.12;
      const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
      // The camera is centred for the hero and the mark, on the stage between.
      const camAt = (idx: number) => (idx === 0 || idx === 5 ? L.w / 2 : L.cx);
      const camX = camAt(k) + (camAt(k + 1) - camAt(k)) * ease(f);
      const camY = L.h / 2;
      const focal = Math.max(L.w, L.h) * 0.9;

      // The hero field is quieter so the type in front of it reads first.
      const heroDim = 1 - clamp(1 - s) * (L.wide ? 0.5 : 0.62);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, L.w, L.h);
      ctx.globalCompositeOperation = "lighter";

      const swirl = L.R * 0.55;
      const mr = L.wide ? 150 : 110;

      for (let c = 0; c < buckets.length; c++) {
        ctx.fillStyle = PALETTE[c];
        const list = buckets[c];
        for (let q = 0; q < list.length; q++) {
          const i = list[q];
          const o = i * 3;
          const t = ease(clamp((f - delay[i]) / 0.62));
          const ax = A[o], ay = A[o + 1], az = A[o + 2];
          const bx = B[o], by = B[o + 1], bz = B[o + 2];
          let x = ax + (bx - ax) * t;
          let y = ay + (by - ay) * t;
          const z = az + (bz - az) * t;

          // Arc across the line of travel, strongest mid-flight.
          const bend = Math.sin(t * Math.PI) * arc[i] * swirl;
          const dx = bx - ax, dy = by - ay;
          const dl = Math.hypot(dx, dy) || 1;
          x += (-dy / dl) * bend;
          y += (dx / dl) * bend;

          // Idle breathing so a held frame is never frozen.
          x += Math.sin(time * 0.7 + phase[i]) * 1.4;
          y += Math.cos(time * 0.6 + phase[i] * 1.3) * 1.4;

          // Pointer: particles near the cursor lean away and light up.
          let glow = 0;
          if (mouse.active > 0.01) {
            const mx = x - mouse.x, my = y - mouse.y;
            const d2 = mx * mx + my * my;
            if (d2 < mr * mr) {
              const d = Math.sqrt(d2) || 1;
              const push = (1 - d / mr) * 18 * mouse.active;
              x += (mx / d) * push;
              y += (my / d) * push;
              glow = (1 - d / mr) * mouse.active;
            }
          }

          // Project.
          const rx = x - camX;
          const X = rx * cosY - z * sinY;
          const Z = rx * sinY + z * cosY;
          const persp = focal / (focal + Z);
          const sx = camX + X * persp;
          const sy = camY + (y - camY) * persp;
          if (sx < -4 || sx > L.w + 4 || sy < -4 || sy > L.h + 4) continue;

          // The hero lattice pulses outward from the centre.
          let wave = 1;
          if (k === 0) {
            const dxc = ax - L.w / 2, dyc = ay - L.h / 2;
            const p = Math.max(0, Math.sin(Math.sqrt(dxc * dxc + dyc * dyc) * 0.011 - time * 1.4));
            const w0 = 0.4 + 0.6 * p * p;
            wave = w0 + (1 - w0) * f;
          }

          const a = clamp((0.08 + 0.5 * persp) * wave * heroDim + glow * 0.6, 0.04, 1);
          const sz = size[i] * (L.wide ? 1.55 : 1.35) * persp * (1 + glow * 0.8);
          ctx.globalAlpha = a;
          ctx.fillRect(sx - sz / 2, sy - sz / 2, sz, sz);
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    };

    const start = () => {
      if (running || document.hidden) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    // Draw only while the story is on screen.
    let visible = true;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(wrap);

    const onVis = () => (document.hidden ? stop() : visible && start());
    document.addEventListener("visibilitychange", onVis);

    let resizeTimer = 0;
    let lastW = window.innerWidth;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        // Phones fire resize when the URL bar slides; only rebuild on a real
        // width change or a large height change.
        const w = window.innerWidth;
        if (w === lastW && Math.abs(window.innerHeight - L.h) < 120) return;
        lastW = w;
        build();
      }, 160);
    };
    window.addEventListener("resize", onResize);

    start();

    return () => {
      stop();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      window.clearTimeout(resizeTimer);
    };
  }, []);

  return (
    <div ref={wrapRef} className="story-field" aria-hidden="true">
      <canvas ref={canvasRef} className="story-field-canvas" />
    </div>
  );
}
