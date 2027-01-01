// ─────────────────────────────────────────────────────────────────────────────
//  Plays path-traced frames on a canvas, driven by the scroll and the finger.
//  Three sources share one canvas: the scroll film, the tourbillon that keeps
//  beating while the page rests, and the 360° turntable of each watch.
//  Frames are rendered by models/blender/film.py.
// ─────────────────────────────────────────────────────────────────────────────

export const FILM = 241, INTRO = 60, TURN = 48, LOOP = 96;
export type Variant = "gold" | "steel" | "black";
type Box = { x: number; y: number; w: number; h: number };
const BASE = "/lab/awan";
const pad = (i: number) => String(i).padStart(3, "0");

/** A numbered run of frames: coarse ones first, decoded only around where we are. */
class Strip {
  private blobs: (Blob | undefined)[];
  private bitmaps = new Map<number, ImageBitmap>();
  private pending = new Set<number>();
  private queue: number[] = [];
  private busy = 0;
  private dead = false;
  private centre = 0;
  private heading = 1;
  private small = new Map<number, ImageBitmap>();
  /** `light`: every `step`th frame also stays decoded at a reduced size, so a fast scroll always has something to show. */
  constructor(private url: (i: number) => string, readonly n: number, private loop: boolean, private reach: number, private changed: () => void, stride = 16, private light?: { step: number; width: number }) {
    this.blobs = new Array(n);
    const seen = new Set<number>();
    for (let s = stride; s >= 1; s = s >> 1) for (let i = 0; i < n; i += s) if (!seen.has(i)) { seen.add(i); this.queue.push(i); }
    if (!loop && !seen.has(n - 1)) this.queue.splice(1, 0, n - 1);
  }
  /** Downloaded from the start up to i, with the first of them decoded. */
  has(i: number) { for (let k = 0; k <= i; k++) if (!this.blobs[k]) return false; return true; }
  sharp(i: number) { return this.bitmaps.get(i); }
  start(parallel = 6) { while (this.busy < parallel && this.queue.length) this.next(); }
  private async next() {
    const i = this.queue.shift();
    if (i === undefined || this.dead) return;
    this.busy++;
    try {
      const r = await fetch(this.url(i));
      if (r.ok) {
        const b = await r.blob();
        this.blobs[i] = b;
        if (this.light && (i % this.light.step === 0 || i === this.n - 1)) {
          const m = await createImageBitmap(b, { resizeWidth: this.light.width, resizeQuality: "medium" });
          if (this.dead) m.close(); else this.small.set(i, m);
        }
        this.want(this.centre);
      }
    } catch { /* a missing frame is covered by its neighbour */ }
    this.busy--;
    if (!this.dead && this.queue.length) this.next();
  }
  private dist(a: number, b: number) { const d = Math.abs(a - b); return this.loop ? Math.min(d, this.n - d) : d; }
  /** Decode what is near i, and let go of what is far. */
  want(i: number) {
    if (this.dead) return;
    if (i !== this.centre) this.heading = i > this.centre ? 1 : -1;
    this.centre = i;
    const near: number[] = [];
    // look further ahead than behind
    for (let d = 0; d <= this.reach; d++) for (const s of !d ? [i] : d * 3 <= this.reach ? [i + d * this.heading, i - d * this.heading] : [i + d * this.heading]) {
      const k = this.loop ? (s + this.n) % this.n : s;
      if (k >= 0 && k < this.n) near.push(k);
    }
    // while the run is still loading, the closest frame we do have must be ready too
    if (!this.blobs[i]) { let best = -1; for (let k = 0; k < this.n; k++) if (this.blobs[k] && (best < 0 || this.dist(k, i) < this.dist(best, i))) best = k; if (best >= 0) near.unshift(best); }
    for (const k of near) {
      if (this.pending.size >= 6) break;
      const b = this.blobs[k];
      if (!b || this.bitmaps.has(k) || this.pending.has(k)) continue;
      this.pending.add(k);
      createImageBitmap(b).then((m) => {
        this.pending.delete(k);
        if (this.dead) return m.close();
        this.bitmaps.set(k, m);
        if (this.bitmaps.size > this.reach * 2 + 6) {
          let far = k;
          for (const q of this.bitmaps.keys()) if (this.dist(q, this.centre) > this.dist(far, this.centre)) far = q;
          this.bitmaps.get(far)!.close(); this.bitmaps.delete(far);
        }
        this.changed();
        this.want(this.centre);
      }, () => this.pending.delete(k));
    }
  }
  /** The decoded frame closest to i. */
  get(i: number) {
    let best = -1;
    for (const k of this.bitmaps.keys()) if (best < 0 || this.dist(k, i) < this.dist(best, i)) best = k;
    if (best === i || !this.small.size) return best < 0 ? undefined : { i: best, image: this.bitmaps.get(best)! };
    let lo = -1;
    for (const k of this.small.keys()) if (lo < 0 || this.dist(k, i) < this.dist(lo, i)) lo = k;
    // the sharp frame wins unless the light one is clearly closer to where the scroll is
    return best >= 0 && this.dist(best, i) <= this.dist(lo, i) ? { i: best, image: this.bitmaps.get(best)! } : { i: lo, image: this.small.get(lo)! };
  }
  dispose() { this.dead = true; this.queue = []; for (const b of [...this.bitmaps.values(), ...this.small.values()]) b.close(); this.bitmaps.clear(); this.small.clear(); this.blobs = []; }
}

const smooth = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

export function createAwan(canvas: HTMLCanvasElement, opts: { tall: boolean; rtl: boolean; still: boolean; intro: boolean; onReady: () => void }) {
  const ctx = canvas.getContext("2d")!;
  const set = opts.tall ? "tall" : "wide";
  const [fw, fh] = opts.tall ? [900, 1600] : [1920, 1080];
  const square = opts.tall ? 1035 : 1080;           // the turntable, measured in film pixels
  let W = 1, H = 1, dpr = 1, dirty = true, ready = false, box: Box | null = null;
  const touch = () => { dirty = true; };
  const film = new Strip((i) => `${BASE}/${set}/${pad(i)}.avif`, FILM, false, 12, () => { touch(); if (!ready && !enter && film.get(0)) { ready = true; opts.onReady(); } }, 16, opts.tall ? { step: 3, width: 450 } : { step: 2, width: 800 });
  const loop = new Strip((i) => `${BASE}/${set}-loop/${pad(i)}.avif`, LOOP, true, 8, touch, 1);
  let enter: Strip | null = opts.intro && !opts.still ? new Strip((i) => `${BASE}/${set}-intro/${pad(i)}.avif`, INTRO, false, 14, touch, 1) : null;
  let beat = -1, waited = 0, curtain = true;                        // the entrance: which moment it is at, and how long it kept us waiting
  const turns: Partial<Record<Variant, Strip>> = {};
  const turn = (v: Variant) => { if (!turns[v]) { turns[v] = new Strip((i) => `${BASE}/turn-${v}/${pad(i)}.avif`, TURN, true, 6, touch, 8); turns[v]!.start(); } return turns[v]!; };
  if (enter) { enter.start(8); setTimeout(() => film.start(4), 500); } else film.start();
  if (!opts.still) fetch(`${BASE}/${set}-loop/box.json`).then((r) => r.json()).then((b: Box) => { box = b; loop.start(3); }, () => {});

  let target = 0, frame = 0, yaw = 0, yawTo = 0, spin = 0, shop = 0, variant: Variant = "gold", before: Variant = "gold", fade = 1, px = 0, py = 0, tx = 0, ty = 0;

  return {
    /** The canvas is never finer than the frames themselves. */
    resize(w: number, h: number) { W = w; H = h; dpr = Math.min(2, window.devicePixelRatio || 1, Math.max(1, 1.15 / Math.max(w / fw, h / fh))); canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); touch(); },
    /** f: film frame · s: 0..1 into the product view, where the watch makes one full turn. */
    /** Where the film actually is, so the page around it can keep step. */
    get frame() { return frame; },
    /** 0 while the name stands alone, 1 once the watch has landed in the middle of it. */
    get arrived() { return enter ? Math.max(0, beat) / (INTRO - 1) : ready ? 1 : 0; },
    /** The site's own opening screen has gone: the entrance may begin. */
    raise() { curtain = false; },
    seek(f: number, s: number) { target = f; shop = s; if (s > 0 || f > 120) turn(variant); },
    setVariant(v: Variant) { if (v === variant) return; before = variant; variant = v; fade = 0; turn(v).want(0); touch(); },
    face(deg: number) { const now = ((yawTo % 360) + 360) % 360; let d = deg - now; if (d > 180) d -= 360; if (d < -180) d += 360; yawTo += d; spin = 0; },
    drag(deg: number) { yawTo += deg; spin = deg; },
    release() { yawTo += spin * 10; spin = 0; },
    look(x: number, y: number) { tx = x; ty = y; },
    render(t: number, dt: number) {
      if (enter) {
        if (!curtain) waited += dt;
        if (beat < 0 && enter.has(INTRO * 0.6) && enter.sharp(0) && enter.sharp(3) && waited > 0.35) beat = 0;
        else if (beat >= 0) { const next = Math.min(INTRO - 1, beat + Math.min(dt, 0.05) * 34); if (enter.sharp(Math.round(next)) || enter.has(Math.round(next)) && dt > 0.045) beat = next; }
        enter.want(Math.round(Math.max(0, beat)));
        touch();
        // over, or overtaken by a visitor who is already scrolling, or too slow a connection to wait for
        if ((beat >= INTRO - 1 && film.sharp(0)) || (!curtain && target > 1.5 && film.get(0)) || (beat < 0 && waited > 6 && film.get(0))) { enter.dispose(); enter = null; if (!ready) { ready = true; opts.onReady(); } }
        else if (beat >= 0 && !ready) { ready = true; opts.onReady(); }
      }
      const k = opts.still ? 1 : 1 - Math.exp(-dt * 16), last = frame, lastYaw = yaw;
      frame += (target - frame) * k; if (Math.abs(target - frame) < 0.02) frame = target;
      yaw += (yawTo - yaw) * k;
      px += (tx - px) * k * 0.4; py += (ty - py) * k * 0.4;
      if (fade < 1) { fade = Math.min(1, fade + dt * 2.6); touch(); }
      const i = Math.round(frame), rest = frame < 0.5, inShop = frame > FILM - 1.5 && shop > 0;
      film.want(i);
      if (rest && box) { loop.want(Math.floor(t * 24) % LOOP); touch(); }
      if (Math.abs(frame - last) > 0.001 || Math.abs(yaw - lastYaw) > 0.01 || Math.abs(tx - px) + Math.abs(ty - py) > 0.002) touch();
      if (!dirty) return;
      dirty = false;

      const s = Math.max(W / fw, H / fh) * dpr, hold = 1 - smooth(frame / 44), aside = smooth((frame - 206) / 30), calm = 1 - aside;
      // the watch steps aside for the product panel: to the start edge on desktop, up on a phone
      const ox = (opts.tall ? 0 : (opts.rtl ? 1 : -1) * 0.155 * W * aside) * dpr + px * 10 * calm * dpr + (opts.tall ? 0 : 50 * s * hold);
      const oy = (opts.tall ? -0.19 * H * aside : 0) * dpr + py * 8 * calm * dpr;
      const cx = canvas.width / 2 + ox, cy = canvas.height / 2 + oy;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingQuality = "high";
      if (inShop) {
        const q = ((Math.round((yaw / 360 + smooth(shop)) * TURN) % TURN) + TURN) % TURN, d = square * s;
        const show = (v: Variant, a: number) => { const st = turn(v); st.want(q); const g = st.get(q); if (!g) return false; ctx.globalAlpha = a; ctx.drawImage(g.image, cx - d / 2, cy - d / 2, d, d); ctx.globalAlpha = 1; return true; };
        if (fade < 1) show(before, 1);
        if (show(variant, smooth(fade)) || fade < 1) return;
      }
      // while the name is on screen the watch is a little smaller, held from below where its strap leaves the frame
      const z = opts.tall ? 1 : 1 - 0.13 * hold, x = cx - (fw * s * z) / 2, y = cy + (fh * s) / 2 - fh * s * z;
      if (enter) {
        const e = enter.get(Math.round(Math.max(0, beat)));
        if (e && beat >= 0) ctx.drawImage(e.image, x, y, fw * s * z, fh * s * z);
        return;
      }
      const g = film.get(i);
      if (!g) return;
      ctx.drawImage(g.image, x, y, fw * s * z, fh * s * z);
      if (rest && box && g.i === 0) {
        const l = loop.get(Math.floor(t * 24) % LOOP);
        if (l) { const bx = x + box.x * fw * s * z, by = y + box.y * fh * s * z, bw = box.w * fw * s * z, bh = box.h * fh * s * z; ctx.clearRect(bx, by, bw, bh); ctx.drawImage(l.image, bx, by, bw, bh); }
      }
    },
    dispose() { enter?.dispose(); film.dispose(); loop.dispose(); Object.values(turns).forEach((x) => x?.dispose()); },
  };
}
export type Awan = ReturnType<typeof createAwan>;
