// ─────────────────────────────────────────────────────────────────────────────
//  DAR — the villa behind the app. Each view was path traced once per sky and
//  once per group of lights, with everything else dark (models/blender/villa.py).
//  Light adds up, so this shader only has to sum the layers the app asks for
//  and develop the result like film. Any switch at any hour stays a photograph.
// ─────────────────────────────────────────────────────────────────────────────

export type Zone = "living" | "bed" | "roof" | "garden" | "pool";
export type Shot = "home" | "living" | "pool" | "energy";

const ZONES: Zone[] = ["living", "bed", "roof", "garden", "pool"];
const SKIES = ["day", "gold", "sunset", "dusk", "night"] as const;
const LAYERS = [...SKIES, ...ZONES, "map"];
const BASE = "/lab/dar";
const ASPECT = 960 / 2078;

// How much of each sky is up at a given hour, and how far the lens opens.
const HOURS: { h: number; sky: number[]; open: number }[] = [
  { h: 6, sky: [0, 0.08, 0, 0.9, 0], open: 1 },
  { h: 7.5, sky: [0.1, 0.8, 0, 0.1, 0], open: 1 },
  { h: 10, sky: [1, 0, 0, 0, 0], open: 1 },
  { h: 15, sky: [1, 0, 0, 0, 0], open: 1 },
  { h: 17, sky: [0.1, 0.9, 0, 0, 0], open: 1 },
  { h: 18.6, sky: [0, 0.1, 0.9, 0, 0], open: 1 },
  { h: 19.6, sky: [0, 0, 0.13, 0.42, 0], open: 1.05 },
  { h: 20.6, sky: [0, 0, 0, 0.3, 0.14], open: 1.15 },
  { h: 21.6, sky: [0, 0, 0, 0.04, 0.17], open: 1.2 },
  { h: 24, sky: [0, 0, 0, 0, 0.13], open: 1.2 },
];
// Indoors the eye opens up to the daylight; lamps need less.
const GAIN: Record<Shot, { sky: number; day: number; lamp: number }> = { home: { sky: 1, day: 1, lamp: 3 }, living: { sky: 1.7, day: 3.2, lamp: 4 }, pool: { sky: 1, day: 1, lamp: 2.6 }, energy: { sky: 1, day: 1, lamp: 3 } };

const VERT = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
const FRAG = `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 uv; out vec4 o;
uniform sampler2D s0,s1,s2,s3,s4,l0,l1,l2,l3,l4,map;
uniform float ss[5], ls[5]; uniform vec3 warm[5]; uniform vec2 cover, shift; uniform float zoom, t, open, alpha;
vec3 lin(sampler2D s, vec2 q){ vec3 c = texture(s, q).rgb; return c * c; }
void main(){
  vec2 q = (uv - .5) * cover / zoom + .5; q.y = 1. - q.y;
  // near things move more than far ones: two steps of the depth map are enough
  float d = texture(map, q).r; d = texture(map, q + shift * (d - .35)).r; q += shift * (d - .35);
  float w = texture(map, q).g;
  float near = .35 + d;
  q += w * near * vec2(sin(q.y * 260. + t * 1.3) + sin(q.y * 143. - q.x * 60. - t * .9), sin(q.x * 90. + q.y * 190. + t * 1.1) * .6) * .0011;
  vec3 c = lin(s0,q)*ss[0] + lin(s1,q)*ss[1] + lin(s2,q)*ss[2] + lin(s3,q)*ss[3] + lin(s4,q)*ss[4]
         + lin(l0,q)*ls[0]*warm[0] + lin(l1,q)*ls[1]*warm[1] + lin(l2,q)*ls[2]*warm[2] + lin(l3,q)*ls[3]*warm[3] + lin(l4,q)*ls[4]*warm[4];
  c *= .6 * open;
  c = clamp((c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14), 0., 1.);
  c = pow(c, vec3(1. / 2.2));
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.;
  o = vec4(c * alpha, alpha);
}`;

// The walk between two views: short films shot along the same path, once by day and once with the lights on.
const WALKS: { a: Shot; b: Shot; n: number }[] = [{ a: "home", b: "living", n: 72 }, { a: "living", b: "pool", n: 72 }, { a: "pool", b: "energy", n: 48 }];
export const TOUR: Shot[] = ["home", "living", "pool", "energy"];
const WALK_FRAG = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D s; uniform vec2 cover; uniform float zoom, dim, alpha;
void main(){ vec2 q = (uv - .5) * cover / zoom + .5; q.y = 1. - q.y; o = vec4(texture(s, q).rgb * dim * alpha, alpha); }`;
type Look = "day" | "eve";
class Walk {
  private blobs: (Blob | null)[]; private pics = new Map<number, ImageBitmap>(); private busy = new Set<number>(); private started = false; private gone = false;
  constructor(private path: string, readonly n: number) { this.blobs = Array(n).fill(null); }
  load() {
    if (this.started) return; this.started = true;
    let next = 0;
    const one = async (): Promise<void> => { const i = next++; if (i >= this.n || this.gone) return; try { const r = await fetch(`${this.path}/${String(i).padStart(3, "0")}.avif`); if (r.ok) this.blobs[i] = await r.blob(); } catch { /* this frame is skipped */ } return one(); };
    for (let k = 0; k < 6; k++) void one();
  }
  get ready() { return this.blobs.filter(Boolean).length > this.n * 0.94; }
  /** Keeps the next few frames decoded and hands back the nearest one that is. */
  at(i: number, dir: number) {
    for (let k = 0; k < 9; k++) { const j = i + k * dir, b = this.blobs[j]; if (!b || this.pics.has(j) || this.busy.has(j)) continue; this.busy.add(j); createImageBitmap(b).then((x) => { this.busy.delete(j); if (this.gone) x.close(); else this.pics.set(j, x); }, () => this.busy.delete(j)); }
    for (const [j, x] of this.pics) if ((j - i) * dir < -3 || Math.abs(j - i) > 12) { x.close(); this.pics.delete(j); }
    for (let k = 0; k < 4; k++) { const x = this.pics.get(i - k * dir); if (x) return x; }
    return null;
  }
  has(i: number) { return this.pics.has(i); }
  rest() { this.pics.forEach((x) => x.close()); this.pics.clear(); }
  dispose() { this.gone = true; this.rest(); }
}

type View = { tex: WebGLTexture[]; used: number };

export async function createVilla(canvas: HTMLCanvasElement, opts: { still: boolean }) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
  if (!gl) throw new Error("WebGL2 is not available");
  const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader"); return s; };
  const link = (frag: string) => { const p = gl.createProgram()!; gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, frag)); gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p); return p; };
  const pr = link(FRAG), wp = link(WALK_FRAG);
  gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = (n: string) => gl.getUniformLocation(pr, n);
  ["s0", "s1", "s2", "s3", "s4", "l0", "l1", "l2", "l3", "l4", "map"].forEach((n, i) => gl.uniform1i(U(n), i));
  const u = { ss: U("ss"), ls: U("ls"), warm: U("warm"), cover: U("cover"), shift: U("shift"), zoom: U("zoom"), t: U("t"), open: U("open"), alpha: U("alpha") };
  const wu = { cover: gl.getUniformLocation(wp, "cover"), zoom: gl.getUniformLocation(wp, "zoom"), dim: gl.getUniformLocation(wp, "dim"), alpha: gl.getUniformLocation(wp, "alpha") };
  const reel = gl.createTexture()!;
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, reel);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const scale: Record<string, number> = await fetch(`${BASE}/layers.json`).then((r) => r.json());
  const views: Partial<Record<Shot, View>> = {}, loading: Partial<Record<Shot, Promise<void>>> = {};
  let dead = false, clock = 0;
  const load = (v: Shot) => loading[v] ??= (async () => {
    const pics = await Promise.all(LAYERS.map(async (l) => {
      const r = await fetch(`${BASE}/${v}-${l}.webp`);
      if (!r.ok) throw new Error(`${v}-${l}: ${r.status}`);
      return createImageBitmap(await r.blob(), { colorSpaceConversion: "none" });
    }));
    if (dead) return;
    const tex = pics.map((b) => {
      const x = gl.createTexture()!;
      gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, x);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, b); b.close();
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return x;
    });
    views[v] = { tex, used: clock };
    // three views at most stay on the graphics card
    const held = (Object.keys(views) as Shot[]).filter((k) => k !== shot && Math.abs(TOUR.indexOf(k) - nowPos) >= 1).sort((a, b) => views[a]!.used - views[b]!.used);
    while (Object.keys(views).length > 3 && held.length) { const k = held.shift()!; views[k]!.tex.forEach((x) => gl.deleteTexture(x)); delete views[k]; delete loading[k]; }
  })().catch((e) => { delete loading[v]; throw e; });

  let w = 390, h = 844, dpr = 1, hour = 19.4, nowHour = 19.4, warmth = 0.7, nowWarm = 0.7; let sway = 0, nowSway = 0;
  let shot: Shot = "home", pos = 0, nowPos = 0;      // 0 garden, 1 living room, 2 pool, 3 roof; anything between is on the way
  const want: Record<Zone, number> = { living: 1, bed: 1, roof: 1, garden: 1, pool: 1 }, lit = { ...want };
  const walks: Record<string, Walk> = {};
  const look = (): Look => (hour > 6.6 && hour < 18.2 ? "day" : "eve");
  const walk = (i: number) => { const w = WALKS[i], id = `${w.a}-${w.b}-${look()}`; return walks[id] ??= new Walk(`${BASE}/walk/${id}`, w.n); };
  // the ways out of this room, and the rooms they lead to, get ready quietly
  const scout = () => { if (dead || opts.still) return; const i = TOUR.indexOf(shot); [i, i - 1, i + 1].forEach((k) => { if (WALKS[k]) walk(k).load(); }); [i + 1, i - 1].forEach((k) => { if (TOUR[k]) load(TOUR[k]).catch(() => {}); }); };
  let scouting = 0;
  const scoutSoon = () => { clearTimeout(scouting); scouting = window.setTimeout(scout, 600); };
  await load("home"); scoutSoon();

  const sky = (x: number) => {
    let i = 0; while (i < HOURS.length - 2 && HOURS[i + 1].h < x) i++;
    const a = HOURS[i], b = HOURS[i + 1]; let k = Math.min(1, Math.max(0, (x - a.h) / (b.h - a.h))); k = k * k * (3 - 2 * k);
    return { sky: a.sky.map((v, j) => v + (b.sky[j] - v) * k), open: a.open + (b.open - a.open) * k };
  };
  const draw = (v: Shot, alpha: number, t: number) => {
    const view = views[v]; if (!view) return;
    view.used = clock;
    view.tex.forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); });
    const s = sky(nowHour), g = GAIN[v];
    gl.uniform1fv(u.ss, SKIES.map((n, i) => s.sky[i] * (scale[`${v}-${n}`] ?? 0) * (g.sky + (g.day - g.sky) * Math.min(1, s.sky[0] + s.sky[1]))));
    gl.uniform1fv(u.ls, ZONES.map((z) => lit[z] * (scale[`${v}-${z}`] ?? 0) * g.lamp));
    const k = nowWarm, lamp = [1, 0.92 - 0.24 * k, 0.86 - 0.5 * k];
    gl.uniform3fv(u.warm, ZONES.flatMap((z) => (z === "pool" ? [1, 1, 1] : z === "living" || z === "bed" ? lamp : [1, 0.72, 0.42])));
    const a = w / h;
    gl.uniform2f(u.cover, Math.min(1, a / ASPECT), Math.min(1, ASPECT / a));
    gl.uniform1f(u.zoom, 1.07);
    gl.uniform2f(u.shift, nowSway * 0.034 + Math.sin(t * 0.35) * 0.014, Math.cos(t * 0.27) * 0.006);
    gl.uniform1f(u.t, t % 1000); gl.uniform1f(u.open, s.open); gl.uniform1f(u.alpha, alpha);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  let onReel = "", dir: 1 | -1 = 1;
  const drawWalk = (pic: ImageBitmap | null, alpha: number) => {
    gl.useProgram(wp); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, reel);
    if (pic) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, pic);
    const a = w / h; gl.uniform2f(wu.cover, Math.min(1, a / ASPECT), Math.min(1, ASPECT / a)); gl.uniform1f(wu.zoom, 1.07);
    const on = ZONES.reduce((a, z) => a + lit[z], 0) / ZONES.length, late = nowHour > 20.2 ? Math.max(0.62, 1 - (nowHour - 20.2) * 0.25) : 1;
    gl.uniform1f(wu.dim, look() === "eve" ? late * (0.5 + 0.5 * on) : 1); gl.uniform1f(wu.alpha, alpha);
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.useProgram(pr);
  };

  return {
    render(t: number, dt: number) {
      clock = t;
      const c = 1 - Math.exp(-dt * 4);
      nowHour += (hour - nowHour) * c; nowWarm += (warmth - nowWarm) * c; nowSway += (sway - nowSway) * c * 0.6;
      for (const z of ZONES) lit[z] += (want[z] - lit[z]) * (1 - Math.exp(-dt * 9));
      // the camera follows the finger, with a little weight, and never teleports
      const gap = pos - nowPos, most = dt * 1.15;
      nowPos = opts.still ? Math.round(pos) : Math.abs(gap) < 0.0006 ? pos : nowPos + Math.max(-most, Math.min(most, gap * (1 - Math.exp(-dt * 9))));
      if (gap) dir = gap > 0 ? 1 : -1;
      const near = TOUR[Math.round(nowPos)];
      if (near !== shot) { shot = near; load(near).catch((e) => console.error("DAR view could not load", e)); scoutSoon(); }
      const i = Math.min(WALKS.length - 1, Math.floor(nowPos)), f = nowPos - i;
      if (f < 0.0015 || f > 0.9985) { draw(f < 0.5 ? TOUR[i] : TOUR[i + 1], 1, t); return; }
      const w = walk(i), a = TOUR[i], b = TOUR[i + 1];
      if (!w.ready) { w.load(); const k = Math.min(1, Math.max(0, (f - 0.3) / 0.4)); if (views[a]) draw(a, 1, t); if (views[b]) draw(b, views[a] ? k * k * (3 - 2 * k) : 1, t); return; }
      const key = `${a}${look()}`, pic = w.at(Math.round(f * (w.n - 1)), dir), edge = Math.min(1, Math.min(f, 1 - f) / 0.05);
      if (pic) onReel = key;
      if (edge < 1 || onReel !== key) draw(f < 0.5 ? a : b, 1, t);
      if (onReel === key) drawWalk(pic, edge);
    },
    resize(cw: number, ch: number, s: number) { w = cw; h = ch; dpr = Math.min(3, (window.devicePixelRatio || 1) * s); canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); gl.viewport(0, 0, canvas.width, canvas.height); },
    setHour(v: number) { const was = look(); hour = v; if (look() !== was) scoutSoon(); },
    setZone(z: Zone, on: boolean) { want[z] = on ? 1 : 0; },
    setWarmth(v: number) { warmth = v; },
    /** Where along the tour the visitor has scrolled to. */
    setTour(v: number) { pos = Math.min(TOUR.length - 1, Math.max(0, v)); },
    setSway(v: number) { sway = v; },
    dispose() { dead = true; clearTimeout(scouting); Object.values(walks).forEach((x) => x.dispose()); gl.deleteTexture(reel); gl.deleteProgram(wp); Object.values(views).forEach((v) => v?.tex.forEach((x) => gl.deleteTexture(x))); gl.deleteBuffer(buf); gl.deleteProgram(pr); },
  };
}
export type Villa = Awaited<ReturnType<typeof createVilla>>;
