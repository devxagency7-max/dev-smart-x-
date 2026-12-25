"use client";

import { useEffect, useRef } from "react";
import { shotFor } from "@/content/projects";

// ─────────────────────────────────────────────────────────────────────────────
//  The story field — one continuous shot from the hero to the end of the film.
//
//  A single canvas of particles sits behind the hero and the five acts. The
//  same particles never leave: as the page scrolls they flow from one figure
//  into the next, so the opening and the closing frame are visibly the same
//  material —
//
//      hex field (hero) → a website on a laptop (Design) → the app on phones (Build)
//      → a live board (Growth) → web + mobile as one system → the DevX mark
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
    return { w, h, wide, cx: rtl ? w * 0.29 : w * 0.71, cy: h * 0.52, R: Math.min(w * 0.165, h * 0.3) };
  }
  return { w, h, wide, cx: w * 0.5, cy: h * 0.73, R: Math.min(w * 0.36, h * 0.15) };
}

// ── The figures ──────────────────────────────────────────────────────────
//
// The hero is a lattice and the close is the DevX mark. The four acts in
// between are real work on real devices: the particles stream in, settle
// into the device and its screen, and the actual screenshot renders in on
// top of them (a scan from the top, like a page loading), so each act
// lands on something the visitor recognises instead of a line drawing.

interface Figure { pts: Float32Array }

function hexField(L: Layout, n: number, r: () => number): Figure {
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
  return { pts: finalize(alongSegments(segs, n, r, 0.8), n, L.w / 2, L.h / 2, L.R * 0.6, r) };
}

type Kind = "laptop" | "monitor" | "phone";
interface Device { kind: Kind; x: number; y: number; w: number; h: number; src: string; dim: number }
interface Scene { devices: Device[]; links: boolean }

const DASH = "dashboard"; // drawn in code, see makeDashboard
const SHOTS = [
  "/work/545/home.webp",
  "/work/545/shop.webp",
  "/work/545/mobile-home.webp",
  "/journey/khaleek-1.webp",
  "/journey/khaleek-3.webp",
];

function scenesFor(L: Layout): Scene[] {
  const { R, cx, cy } = L;
  const s = L.wide ? 1 : 0.8;
  const screen = (kind: Kind, w: number, x: number, y: number, src: string): Device =>
    ({ kind, w, h: w * 0.625, x: x - w / 2, y: y - (w * 0.625) / 2, src, dim: 0 });
  const phone = (h: number, aspect: number, x: number, y: number, src: string, dim = 0): Device =>
    ({ kind: "phone", w: h * aspect, h, x: x - (h * aspect) / 2, y: y - h / 2, src, dim });
  return [
    // Design — the website, on a laptop.
    { links: false, devices: [screen("laptop", R * 2.55, cx, cy - R * 0.12, SHOTS[0])] },
    // Build — the app, on two phones.
    {
      links: false,
      devices: [
        phone(R * 1.8, 0.453, cx - R * 0.52 * s, cy - R * 0.14, SHOTS[3], 0.3),
        phone(R * 2.08, 0.453, cx + R * 0.36 * s, cy, SHOTS[4]),
      ],
    },
    // Growth — the live board, on a monitor.
    { links: false, devices: [screen("monitor", R * 2.5, cx, cy - R * 0.22, DASH)] },
    // Connect — web, mobile and app as one system.
    {
      links: true,
      devices: [
        screen("laptop", R * 2.0 * s, cx - R * 0.2 * s, cy - R * 0.22, SHOTS[1]),
        phone(R * 1.1 * s, 0.453, cx - R * 1.12 * s, cy + R * 0.42, SHOTS[4]),
        phone(R * 1.22 * s, 0.532, cx + R * 0.86 * s, cy + R * 0.34, SHOTS[2]),
      ],
    },
  ];
}

/** Picks pixels of a screenshot in proportion to how much is going on there. */
interface Sampler { w: number; h: number; cum: Float32Array }

function makeSampler(img: CanvasImageSource, iw: number, ih: number): Sampler | null {
  const w = 96;
  const h = Math.max(1, Math.round((ih / iw) * w));
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, w, h);
  const d = ctx.getImageData(0, 0, w, h).data;
  const luma = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) luma[i] = (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) / 255;
  const cum = new Float32Array(w * h);
  let acc = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const gx = x + 1 < w ? Math.abs(luma[i + 1] - luma[i]) : 0;
      const gy = y + 1 < h ? Math.abs(luma[i + w] - luma[i]) : 0;
      acc += 0.06 + (gx + gy) * 3 + luma[i] * 0.25;
      cum[i] = acc;
    }
  }
  return { w, h, cum };
}

function samplePixel(sp: Sampler, r: () => number): [number, number] {
  const t = r() * sp.cum[sp.cum.length - 1];
  let lo = 0, hi = sp.cum.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (sp.cum[mid] < t) lo = mid + 1;
    else hi = mid;
  }
  return [((lo % sp.w) + r()) / sp.w, (Math.floor(lo / sp.w) + r()) / sp.h];
}

function bezel(d: Device) {
  const phone = d.kind === "phone";
  const pad = phone ? d.w * 0.055 : d.w * 0.028;
  return { pad, x: d.x - pad, y: d.y - pad, w: d.w + pad * 2, h: d.h + pad * 2 };
}

/** Particle targets for a scene: the screens (weighted by their content) and the device bodies. */
function sceneFigure(L: Layout, sc: Scene, n: number, r: () => number, samplers: Map<string, Sampler>): Figure {
  const weights = sc.devices.map((d) => d.w * d.h * (1 - d.dim * 0.5));
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  const pts: Pt[] = [];
  sc.devices.forEach((d, di) => {
    const count = Math.round((weights[di] / total) * n);
    const onScreen = Math.round(count * 0.72);
    const sp = samplers.get(d.src);
    for (let i = 0; i < onScreen; i++) {
      const [u, v] = sp ? samplePixel(sp, r) : [r(), r()];
      pts.push([d.x + u * d.w, d.y + v * d.h, 0]);
    }
    const b = bezel(d);
    const segs = rectSegs(b.x, b.y, b.w, b.h);
    if (d.kind === "laptop") segs.push([b.x - d.w * 0.06, b.y + b.h, b.x + b.w + d.w * 0.06, b.y + b.h]);
    if (d.kind === "monitor") segs.push([d.x + d.w * 0.5, b.y + b.h, d.x + d.w * 0.5, b.y + b.h + d.w * 0.09], [d.x + d.w * 0.34, b.y + b.h + d.w * 0.09, d.x + d.w * 0.66, b.y + b.h + d.w * 0.09]);
    pts.push(...alongSegments(segs, count - onScreen, r, 0.8));
  });
  return { pts: finalize(pts, n, L.cx, L.cy, L.R * 0.22, r) };
}

/** A believable live operations board, drawn once (labels follow the locale). */
function makeDashboard(rtl: boolean): HTMLCanvasElement {
  const W = 1200, H = 750;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const X = (x: number, w = 0) => (rtl ? W - x - w : x);
  const font = (px: number, weight = 600) => `${weight} ${px}px "Segoe UI", Tahoma, system-ui, sans-serif`;
  const text = (s: string, x: number, y: number, px: number, color: string, weight = 600) => {
    g.font = font(px, weight);
    g.fillStyle = color;
    g.textAlign = rtl ? "right" : "left";
    g.direction = rtl ? "rtl" : "ltr";
    g.fillText(s, X(x), y);
  };
  const box = (x: number, y: number, w: number, h: number, r: number, fill: string, stroke?: string) => {
    g.beginPath();
    g.roundRect(X(x, w), y, w, h, r);
    g.fillStyle = fill;
    g.fill();
    if (stroke) {
      g.strokeStyle = stroke;
      g.lineWidth = 1.5;
      g.stroke();
    }
  };
  const L = rtl
    ? { title: "لوحة التشغيل", live: "مباشر", k: ["الطلبات النهارده", "الإيرادات", "في المخزون"], chart: "المبيعات — آخر ٣٠ يوم", bars: "الطلبات حسب الفرع", recent: "آخر الطلبات", rows: ["طلب #4821", "طلب #4820", "طلب #4819"], st: ["اتشحن", "بيتجهز", "اتسلّم"], menu: ["الرئيسية", "الطلبات", "المخزون", "العملاء", "التقارير"] }
    : { title: "Operations board", live: "Live", k: ["Orders today", "Revenue", "In stock"], chart: "Sales — last 30 days", bars: "Orders by branch", recent: "Latest orders", rows: ["Order #4821", "Order #4820", "Order #4819"], st: ["Shipped", "Packing", "Delivered"], menu: ["Overview", "Orders", "Inventory", "Customers", "Reports"] };

  g.fillStyle = "#0a0f17";
  g.fillRect(0, 0, W, H);
  // Sidebar
  box(0, 0, 220, H, 0, "#0d1420");
  box(28, 30, 40, 40, 12, "#2F6FE4");
  text("DevX", 82, 58, 22, "#ffffff", 700);
  L.menu.forEach((m, i) => {
    if (i === 0) box(18, 108 + i * 54, 184, 42, 10, "rgba(47,111,228,0.22)");
    box(34, 121 + i * 54, 16, 16, 4, i === 0 ? "#5FA8FF" : "rgba(255,255,255,0.22)");
    text(m, 62, 135 + i * 54, 17, i === 0 ? "#ffffff" : "rgba(255,255,255,0.55)", 500);
  });
  // Header
  text(L.title, 252, 64, 30, "#ffffff", 700);
  box(1060, 38, 110, 36, 18, "rgba(34,197,94,0.14)", "rgba(34,197,94,0.4)");
  g.beginPath();
  g.arc(X(1080), 56, 5, 0, Math.PI * 2);
  g.fillStyle = "#22c55e";
  g.fill();
  text(L.live, 1094, 63, 16, "#86efac", 600);
  // KPI cards
  const kpis = [["1,284", "+12%"], ["486K", "+18%"], ["3,920", "+4%"]];
  kpis.forEach(([v, dlt], i) => {
    const x = 252 + i * 312;
    box(x, 100, 292, 128, 18, "#111a28", "rgba(255,255,255,0.06)");
    text(L.k[i], x + 24, 140, 16, "rgba(255,255,255,0.55)", 500);
    text(v, x + 24, 196, 40, "#ffffff", 700);
    text(dlt, x + 210, 196, 18, "#4ade80", 700);
  });
  // Area chart
  box(252, 252, 600, 300, 18, "#111a28", "rgba(255,255,255,0.06)");
  text(L.chart, 276, 290, 17, "rgba(255,255,255,0.8)", 600);
  const cx0 = 276, cw = 552, cy0 = 520, ch = 190;
  g.strokeStyle = "rgba(255,255,255,0.06)";
  g.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    g.beginPath();
    g.moveTo(X(cx0), cy0 - (i * ch) / 3);
    g.lineTo(X(cx0 + cw), cy0 - (i * ch) / 3);
    g.stroke();
  }
  const vals = [0.22, 0.28, 0.25, 0.34, 0.31, 0.4, 0.38, 0.47, 0.44, 0.55, 0.52, 0.63, 0.6, 0.72, 0.69, 0.81, 0.86];
  // Time runs left to right in both languages, so growth always reads as growth.
  const left = rtl ? W - cx0 - cw : cx0;
  const P = vals.map((v, i) => [left + (i / (vals.length - 1)) * cw, cy0 - v * ch] as const);
  const curve = () => {
    g.moveTo(P[0][0], P[0][1]);
    for (let i = 1; i < P.length; i++) {
      const mx = (P[i - 1][0] + P[i][0]) / 2;
      g.bezierCurveTo(mx, P[i - 1][1], mx, P[i][1], P[i][0], P[i][1]);
    }
  };
  const grad = g.createLinearGradient(0, cy0 - ch, 0, cy0);
  grad.addColorStop(0, "rgba(95,168,255,0.45)");
  grad.addColorStop(1, "rgba(95,168,255,0)");
  g.beginPath();
  curve();
  g.lineTo(P[P.length - 1][0], cy0);
  g.lineTo(P[0][0], cy0);
  g.closePath();
  g.fillStyle = grad;
  g.fill();
  g.beginPath();
  curve();
  g.strokeStyle = "#5FA8FF";
  g.lineWidth = 3.5;
  g.stroke();
  const last = P[P.length - 1];
  g.beginPath();
  g.arc(last[0], last[1], 7, 0, Math.PI * 2);
  g.fillStyle = "#ffffff";
  g.fill();
  // Bars
  box(872, 252, 298, 300, 18, "#111a28", "rgba(255,255,255,0.06)");
  text(L.bars, 896, 290, 17, "rgba(255,255,255,0.8)", 600);
  [0.55, 0.8, 0.42, 0.95, 0.68, 0.74].forEach((v, i) => {
    const bh = v * 190;
    box(900 + i * 44, 520 - bh, 26, bh, 7, i === 3 ? "#5FA8FF" : "rgba(47,111,228,0.55)");
  });
  // Latest orders
  box(252, 576, 918, 150, 18, "#111a28", "rgba(255,255,255,0.06)");
  text(L.recent, 276, 612, 17, "rgba(255,255,255,0.8)", 600);
  const pill = ["#22c55e", "#f59e0b", "#5FA8FF"];
  L.rows.forEach((row, i) => {
    const y = 646 + i * 30;
    text(row, 276, y, 16, "rgba(255,255,255,0.7)", 500);
    box(560, y - 16, 300, 8, 4, "rgba(255,255,255,0.08)");
    box(560, y - 16, 300 * [0.9, 0.55, 1][i], 8, 4, pill[i]);
    text(L.st[i], 1040, y, 15, pill[i], 600);
  });
  return c;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function markFigure(L: Layout, n: number, r: () => number, mask: { w: number; h: number; pts: [number, number][] } | null): Figure {
  // Upper part of the stage: the closing copy sits underneath it.
  const cx = L.w / 2, cy = L.h * (L.wide ? 0.34 : 0.3);
  if (!mask || !mask.pts.length) {
    // Until the artwork has loaded: a bold X, which is what the mark is.
    const s = Math.min(L.w * 0.32, L.h * 0.3);
    const segs: [number, number, number, number][] = [[cx - s, cy - s * 0.8, cx + s, cy + s * 0.8], [cx + s, cy - s * 0.8, cx - s, cy + s * 0.8]];
    return { pts: finalize(alongSegments(segs, n, r, s * 0.18), n, cx, cy, s * 0.3, r) };
  }
  const width = L.wide ? Math.min(L.w * 0.5, 720) : L.w * 0.9;
  const scale = width / mask.w;
  const pts: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const [mx, my] = mask.pts[Math.floor(r() * mask.pts.length)];
    pts.push([cx + (mx - mask.w / 2 + (r() - 0.5)) * scale, cy + (my - mask.h / 2 + (r() - 0.5)) * scale, 0]);
  }
  return { pts: finalize(pts, n, cx, cy, width * 0.06, r) };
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
    let scenes: Scene[] = [];
    const images = new Map<string, CanvasImageSource>();
    const samplers = new Map<string, Sampler>();
    let markImg: HTMLImageElement | null = null;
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
      scenes = scenesFor(L);
      shapes = [
        hexField(L, N, r),
        ...scenes.map((sc) => sceneFigure(L, sc, N, r, samplers)),
        markFigure(L, N, r, mask),
      ].map((f) => f.pts);
    };

    // The live board is drawn in code, so it is ready at once.
    const dash = makeDashboard(rtl);
    images.set(DASH, dash);
    const dashSampler = makeSampler(dash, dash.width, dash.height);
    if (dashSampler) samplers.set(DASH, dashSampler);

    build();
    void loadMask("/logo-mark.webp").then((m) => {
      mask = m;
      if (m) shapes[5] = markFigure(L, N, rng(13), m).pts;
    });
    void loadImage("/logo-mark.webp").then((img) => (markImg = img));
    // Screenshots: once they arrive, the particles settle on their content.
    void Promise.all(SHOTS.map((src) => loadImage(shotFor(src, rtl ? "ar" : "en")).then((img) => {
      if (!img) return;
      images.set(src, img);
      const sp = makeSampler(img, img.naturalWidth, img.naturalHeight);
      if (sp) samplers.set(src, sp);
    }))).then(() => {
      const r = rng(11);
      scenes.forEach((sc, i) => (shapes[i + 1] = sceneFigure(L, sc, N, r, samplers).pts));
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
      const raw = clamp(s - k);
      // Hold: around every act the figure stays fully formed for a stretch of
      // scroll (the first and last 18% of each step), so it can be read
      // before it starts flowing into the next one.
      const f = clamp((raw - 0.18) / 0.64);
      const A = shapes[k];
      const B = shapes[k + 1];
      // How much of the real image is showing: the act being left fades out
      // early, the next one renders in once its particles have landed.
      const leaving = k >= 1 ? 1 - ease(clamp(f / 0.32)) : 0;
      const arriving = ease(clamp((f - 0.55) / 0.3));
      const revealB = ease(clamp((f - 0.5) / 0.42));
      const formed = Math.max(leaving, arriving);
      const pDim = 1 - 0.88 * formed;

      // Camera: a slow yaw through the film plus a touch of pointer parallax.
      // Gentle, and calmer still while a figure is held.
      const inHero = s < 1;
      mouse.active += ((inHero && mouse.x > -999 ? 1 : 0) - mouse.active) * (1 - Math.exp(-dt * 4));
      const px = L.wide && mouse.x > -999 ? (mouse.x / L.w - 0.5) : 0;
      const moving = Math.sin(f * Math.PI);
      const yaw = (Math.sin(s * 1.15 + time * 0.1) * (0.04 + 0.08 * moving) + px * 0.1) * (1 - 0.7 * formed);
      const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
      // The camera is centred for the hero and the mark, on the stage between.
      const camAt = (idx: number) => (idx === 0 || idx === 5 ? L.w / 2 : L.cx);
      const camX = camAt(k) + (camAt(k + 1) - camAt(k)) * ease(f);
      const camY = L.h / 2;
      const focal = Math.max(L.w, L.h) * 0.9;
      const project = (x: number, y: number) => {
        const rx = x - camX;
        const X = rx * cosY;
        const Z = rx * sinY;
        const persp = focal / (focal + Z);
        return [camX + X * persp, camY + (y - camY) * persp];
      };

      // The hero field is quieter so the type in front of it reads first.
      const heroDim = 1 - clamp(1 - s) * (L.wide ? 0.5 : 0.62);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, L.w, L.h);
      ctx.globalCompositeOperation = "lighter";

      // ── The real thing: the leaving act's device dissolves back into
      // particles, the arriving one renders in as its particles land. ──
      ctx.globalCompositeOperation = "source-over";
      const cover = (img: CanvasImageSource, x: number, y: number, w: number, h: number) => {
        const iw = (img as HTMLImageElement).naturalWidth || (img as HTMLCanvasElement).width;
        const ih = (img as HTMLImageElement).naturalHeight || (img as HTMLCanvasElement).height;
        const sc = Math.max(w / iw, h / ih);
        const sw = w / sc, sh = h / sc;
        ctx.drawImage(img, (iw - sw) / 2, 0, sw, sh, x, y, w, h); // top-aligned crop
      };
      const drawDevice = (d: Device, alpha: number, reveal: number) => {
        const [x, y] = project(d.x, d.y);
        const [x2, y2] = project(d.x + d.w, d.y + d.h);
        const w = x2 - x, h = y2 - y;
        const phone = d.kind === "phone";
        const pad = phone ? w * 0.055 : w * 0.028;
        const rad = phone ? w * 0.17 : w * 0.018;
        ctx.globalAlpha = alpha * (1 - d.dim);
        // Light the screen throws on the floor.
        const fy = y2 + pad + (d.kind === "phone" ? 0 : w * 0.06);
        const glow = ctx.createRadialGradient(x + w / 2, fy, 0, x + w / 2, fy, w * 0.75);
        glow.addColorStop(0, "rgba(47,111,228,0.32)");
        glow.addColorStop(1, "rgba(47,111,228,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(x - w * 0.3, fy - w * 0.25, w * 1.6, w * 0.5);
        // Stand or keyboard deck.
        if (d.kind === "monitor") {
          const nk = ctx.createLinearGradient(0, y2, 0, y2 + w * 0.1);
          nk.addColorStop(0, "#1c2535");
          nk.addColorStop(1, "#0b1019");
          ctx.fillStyle = nk;
          ctx.fillRect(x + w * 0.46, y2 + pad, w * 0.08, w * 0.09);
          ctx.beginPath();
          ctx.ellipse(x + w / 2, y2 + pad + w * 0.092, w * 0.17, w * 0.016, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (d.kind === "laptop") {
          const dy = y2 + pad;
          const dk = ctx.createLinearGradient(0, dy, 0, dy + w * 0.04);
          dk.addColorStop(0, "#3a465c");
          dk.addColorStop(1, "#0c111a");
          ctx.fillStyle = dk;
          ctx.beginPath();
          ctx.moveTo(x - pad - w * 0.02, dy);
          ctx.lineTo(x + w + pad + w * 0.02, dy);
          ctx.lineTo(x + w + pad + w * 0.07, dy + w * 0.032);
          ctx.lineTo(x - pad - w * 0.07, dy + w * 0.032);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "rgba(255,255,255,0.12)";
          ctx.fillRect(x + w * 0.42, dy, w * 0.16, w * 0.006);
        }
        // Body.
        const body = ctx.createLinearGradient(x, y - pad, x + w * 0.4, y + h + pad);
        body.addColorStop(0, "#222c3d");
        body.addColorStop(1, "#06090f");
        ctx.beginPath();
        ctx.roundRect(x - pad, y - pad, w + pad * 2, h + pad * 2, rad + pad * 0.6);
        ctx.fillStyle = body;
        ctx.fill();
        ctx.strokeStyle = "rgba(150,195,255,0.28)";
        ctx.lineWidth = 1;
        ctx.stroke();
        // Screen.
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, phone ? rad * 0.78 : 3);
        ctx.clip();
        ctx.fillStyle = "#05080d";
        ctx.fillRect(x, y, w, h);
        const img = images.get(d.src);
        if (img && reveal > 0) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(x, y, w, h * reveal);
          ctx.clip();
          cover(img, x, y, w, h);
          ctx.restore();
          if (reveal < 1) {
            const sy = y + h * reveal;
            const scan = ctx.createLinearGradient(0, sy - 18, 0, sy);
            scan.addColorStop(0, "rgba(125,184,255,0)");
            scan.addColorStop(1, "rgba(125,184,255,0.5)");
            ctx.fillStyle = scan;
            ctx.fillRect(x, sy - 18, w, 18);
            ctx.fillStyle = "#CFE4FF";
            ctx.fillRect(x, sy - 1, w, 1.5);
          }
        }
        // Glass.
        const sheen = ctx.createLinearGradient(x, y, x + w * 0.7, y + h);
        sheen.addColorStop(0, "rgba(255,255,255,0.12)");
        sheen.addColorStop(0.42, "rgba(255,255,255,0.02)");
        sheen.addColorStop(0.43, "rgba(255,255,255,0)");
        ctx.fillStyle = sheen;
        ctx.fillRect(x, y, w, h);
        ctx.restore();
        if (phone) {
          ctx.beginPath();
          ctx.roundRect(x + w * 0.36, y + h * 0.016, w * 0.28, h * 0.03, h * 0.015);
          ctx.fillStyle = "#000";
          ctx.fill();
        }
      };
      const drawScene = (idx: number, alpha: number, reveal: number) => {
        const sc = scenes[idx - 1];
        if (!sc || alpha <= 0.01) return;
        if (sc.links) {
          // The three parts of one system, with data running between them.
          const centre = (d: Device) => project(d.x + d.w / 2, d.y + d.h / 2);
          const [hx, hy] = centre(sc.devices[0]);
          ctx.globalAlpha = alpha * 0.8;
          ctx.strokeStyle = "#7DB8FF";
          ctx.lineWidth = 1.4;
          ctx.setLineDash([6, 10]);
          ctx.lineDashOffset = -time * 40;
          ctx.shadowColor = "rgba(47,111,228,0.9)";
          ctx.shadowBlur = 8;
          for (const d of sc.devices.slice(1)) {
            const [ex, ey] = centre(d);
            ctx.beginPath();
            ctx.moveTo(hx, hy);
            ctx.quadraticCurveTo((hx + ex) / 2, Math.max(hy, ey) + L.R * 0.5, ex, ey);
            ctx.stroke();
          }
          ctx.setLineDash([]);
          ctx.shadowBlur = 0;
        }
        for (const d of sc.devices) drawDevice(d, alpha, reveal);
      };
      const drawMark = (alpha: number) => {
        if (!markImg || alpha <= 0.01) return;
        const width = L.wide ? Math.min(L.w * 0.5, 720) : L.w * 0.9;
        const height = width * (markImg.naturalHeight / markImg.naturalWidth);
        const mx = L.w / 2, my = L.h * (L.wide ? 0.34 : 0.3);
        const [x, y] = project(mx - width / 2, my - height / 2);
        const [x2, y2] = project(mx + width / 2, my + height / 2);
        ctx.globalAlpha = alpha;
        ctx.shadowColor = "rgba(47,111,228,0.7)";
        ctx.shadowBlur = 30;
        ctx.drawImage(markImg, x, y, x2 - x, y2 - y);
        ctx.shadowBlur = 0;
      };
      if (k >= 1 && k <= 4) drawScene(k, leaving, 1);
      if (k + 1 <= 4) drawScene(k + 1, arriving, revealB);
      if (k + 1 === 5) drawMark(arriving);
      if (k === 5) drawMark(1);
      ctx.globalAlpha = 1;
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

          const a = clamp(((0.08 + 0.5 * persp) * wave * heroDim + glow * 0.6) * pDim, 0, 1);
          if (a < 0.015) continue;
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
