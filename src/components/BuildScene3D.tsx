"use client";

import { useEffect, useRef } from "react";

// ─────────────────────────────────────────────────────────────────────────────
//  Act 2 — "Build": a real 3D building that goes up as you scroll.
//
//  The scroll bar is the playhead (like a product film): floor by floor the
//  slab is set, the columns rise and the glass closes in, while a tower crane
//  climbs with the building and the camera travels from the foundations to a
//  wide shot of the finished tower. Scroll back and it comes down again.
//
//  • three.js is loaded only when the visitor approaches the film.
//  • The particles of the story field hand over to this scene and take over
//    again after it (StoryField reads the same scroll position).
//  • Renders only while the act is on screen; reduced motion gets nothing.
// ─────────────────────────────────────────────────────────────────────────────

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Story position shared with StoryField: 1 … 5 across the film's five acts. */
export function storyPosition(): number {
  const journey = document.getElementById("journey");
  const hero = document.getElementById("hero");
  const vh = window.innerHeight;
  const jr = journey?.getBoundingClientRect();
  if (jr && jr.top <= 0) return 1 + clamp(-jr.top / Math.max(1, jr.height - vh)) * 4;
  const hr = hero?.getBoundingClientRect();
  return hr ? clamp(-hr.top / Math.max(1, hr.height)) : 0;
}

/** How much of the 3D scene is showing at story position s (0…1). */
export function buildVisibility(s: number): number {
  return smooth(1.42, 1.72, s) * (1 - smooth(2.32, 2.6, s));
}

type Three = typeof import("three");

export default function BuildScene3D() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const journey = document.getElementById("journey");
    if (!wrap || !canvas || !journey) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let disposed = false;
    let stop = () => {};
    const io = new IntersectionObserver(
      async ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const THREE = await import("three");
        const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");
        if (disposed) return;
        try {
          stop = run(THREE, RoomEnvironment, canvas);
        } catch {
          // No WebGL: the particle figure simply stays.
        }
      },
      { rootMargin: "150% 0px" },
    );
    io.observe(journey);

    return () => {
      disposed = true;
      io.disconnect();
      stop();
    };
  }, []);

  return (
    <div ref={wrapRef} className="build-3d" aria-hidden="true">
      <canvas ref={canvasRef} className="build-3d-canvas" />
    </div>
  );
}

function run(
  THREE: Three,
  RoomEnvironment: typeof import("three/examples/jsm/environments/RoomEnvironment.js").RoomEnvironment,
  canvas: HTMLCanvasElement,
) {
  const rtl = document.documentElement.dir === "rtl";
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x060a12, 24, 52);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 140);

  // ── Light: a warm key with soft shadows, a brand-blue rim from behind. ──
  scene.add(new THREE.HemisphereLight(0x9cc8ff, 0x05080d, 0.55));
  const key = new THREE.DirectionalLight(0xfff0dc, 2.6);
  key.position.set(9, 15, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -9, right: 9, top: 11, bottom: -6, near: 1, far: 45 });
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x5fa8ff, 2.4);
  rim.position.set(-9, 7, -9);
  scene.add(rim);
  const glow = new THREE.PointLight(0x2f6fe4, 40, 22, 2);
  glow.position.set(-5, 1.5, 5);
  scene.add(glow);

  // ── Materials ──
  const concrete = new THREE.MeshStandardMaterial({ color: 0x8e97a2, roughness: 0.8, metalness: 0.04 });
  const concreteDark = new THREE.MeshStandardMaterial({ color: 0x5b6470, roughness: 0.88, metalness: 0.04 });
  const steel = new THREE.MeshStandardMaterial({ color: 0x202838, roughness: 0.35, metalness: 0.85 });
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x2c5fa8, roughness: 0.04, metalness: 0.6, transparent: true, opacity: 0.62,
    clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.8,
  });
  const crane = new THREE.MeshStandardMaterial({ color: 0xe2a52a, roughness: 0.45, metalness: 0.35 });
  const site = new THREE.MeshStandardMaterial({ color: 0x0f141c, roughness: 0.95, metalness: 0 });
  const led = new THREE.MeshBasicMaterial({ color: 0x5fa8ff });

  const box = (w: number, h: number, d: number, mat: import("three").Material, bottom = false) => {
    const g = new THREE.BoxGeometry(w, h, d);
    if (bottom) g.translate(0, h / 2, 0);
    const m = new THREE.Mesh(g, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };

  // ── The site ──
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.2, 0.24, 96), site);
  plate.position.y = -0.12;
  plate.receiveShadow = true;
  scene.add(plate);
  const edge = new THREE.Mesh(new THREE.TorusGeometry(6.2, 0.025, 8, 160), led);
  edge.rotation.x = Math.PI / 2;
  scene.add(edge);
  const grid = new THREE.GridHelper(11, 22, 0x2f6fe4, 0x16243b);
  (grid.material as import("three").Material).transparent = true;
  (grid.material as import("three").Material).opacity = 0.32;
  grid.position.y = 0.004;
  scene.add(grid);
  const foundation = box(4.7, 0.3, 3.7, concreteDark, true);
  scene.add(foundation);

  // ── The tower: N floors, each set, raised and glazed in turn ──
  const N = 8, W = 4, D = 3, H = 0.62, T = 0.14;
  const base = 0.3;
  const lit = [1, 0, 1, 1, 0, 1, 0, 1];
  interface Floor { g: import("three").Group; slab: import("three").Mesh; cols: import("three").Mesh[]; panels: import("three").Mesh[]; light: import("three").Mesh }
  const floors: Floor[] = [];
  const colX = [-W / 2 + 0.12, -W / 6, W / 6, W / 2 - 0.12];
  const colZ = [-D / 2 + 0.12, D / 2 - 0.12];
  for (let i = 0; i < N; i++) {
    const g = new THREE.Group();
    g.position.y = base + i * H;
    const slab = box(W + 0.12, T, D + 0.12, concrete, true);
    g.add(slab);
    const cols: import("three").Mesh[] = [];
    for (const x of colX) for (const z of colZ) {
      const c = box(0.14, H - T, 0.14, concrete, true);
      c.position.set(x, T, z);
      g.add(c);
      cols.push(c);
    }
    const core = box(1.0, H - T, 0.9, concreteDark, true);
    core.position.set(0, T, 0);
    g.add(core);
    cols.push(core);
    const panels: import("three").Mesh[] = [];
    const ph = H - T - 0.03;
    const addSide = (count: number, len: number, place: (k: number, pw: number) => [number, number, number], rotY: number) => {
      const pw = len / count;
      for (let k = 0; k < count; k++) {
        const p = box(pw - 0.035, ph, 0.03, glass, true);
        p.castShadow = false;
        const [x, , z] = place(k, pw);
        p.position.set(x, T + 0.015, z);
        p.rotation.y = rotY;
        g.add(p);
        panels.push(p);
        const mul = box(0.03, ph, 0.05, steel, true);
        mul.position.copy(p.position);
        mul.rotation.y = rotY;
        mul.translateX(pw / 2);
        g.add(mul);
        panels.push(mul);
      }
    };
    addSide(6, W, (k, pw) => [-W / 2 + pw * (k + 0.5), 0, D / 2 + 0.02], 0);
    addSide(6, W, (k, pw) => [W / 2 - pw * (k + 0.5), 0, -D / 2 - 0.02], Math.PI);
    addSide(4, D, (k, pw) => [W / 2 + 0.02, 0, D / 2 - pw * (k + 0.5)], Math.PI / 2);
    addSide(4, D, (k, pw) => [-W / 2 - 0.02, 0, -D / 2 + pw * (k + 0.5)], -Math.PI / 2);
    const light = new THREE.Mesh(
      new THREE.BoxGeometry(W - 0.5, H - T - 0.12, D - 0.5),
      new THREE.MeshBasicMaterial({ color: 0xffd7a0, transparent: true, opacity: 0, depthWrite: false }),
    );
    light.position.y = T + (H - T) / 2;
    g.add(light);
    scene.add(g);
    floors.push({ g, slab, cols, panels, light });
  }
  // Roof: slab, parapet, plant and a blue light line on the crown.
  const roof = new THREE.Group();
  roof.position.y = base + N * H;
  roof.add(box(W + 0.12, T, D + 0.12, concrete, true));
  const parapet = box(W + 0.12, 0.16, 0.06, concrete, true);
  parapet.position.set(0, T, D / 2 + 0.03);
  roof.add(parapet);
  const parapet2 = parapet.clone();
  parapet2.position.z = -D / 2 - 0.03;
  roof.add(parapet2);
  const plant = box(1.1, 0.35, 0.8, steel, true);
  plant.position.set(-0.8, T, -0.3);
  roof.add(plant);
  const crown = new THREE.Mesh(new THREE.BoxGeometry(W + 0.16, 0.035, D + 0.16), led);
  crown.position.y = T + 0.17;
  roof.add(crown);
  scene.add(roof);

  // ── Tower crane: climbs with the building, swings the next slab in ──
  const craneG = new THREE.Group();
  const mastX = -(W / 2 + 1.35), mastZ = -D / 2 - 0.5;
  craneG.position.set(mastX, 0, mastZ);
  scene.add(craneG);
  const SEG = 0.6, SEGS = 15;
  const mast: import("three").Group[] = [];
  for (let s = 0; s < SEGS; s++) {
    const seg = new THREE.Group();
    seg.position.y = s * SEG;
    for (const [x, z] of [[-0.16, -0.16], [0.16, -0.16], [0.16, 0.16], [-0.16, 0.16]]) {
      const v = box(0.04, SEG, 0.04, crane, true);
      v.position.set(x, 0, z);
      seg.add(v);
    }
    for (const r of [0, Math.PI / 2]) {
      const d = box(0.025, Math.hypot(SEG, 0.32), 0.025, crane);
      d.position.set(0, SEG / 2, 0.16);
      d.rotation.z = Math.atan2(0.32, SEG);
      const holder = new THREE.Group();
      holder.rotation.y = r;
      holder.add(d);
      seg.add(holder);
    }
    craneG.add(seg);
    mast.push(seg);
  }
  const top = new THREE.Group(); // slewing part: cab, jib, counter-jib
  craneG.add(top);
  const cab = box(0.5, 0.32, 0.4, crane, true);
  cab.position.set(0.05, 0, 0);
  top.add(cab);
  const jibLen = 5.2;
  const jib = new THREE.Group();
  top.add(jib);
  for (const [y, z] of [[0.62, 0], [0.32, -0.12], [0.32, 0.12]]) {
    const chord = box(jibLen, 0.035, 0.035, crane);
    chord.position.set(-jibLen / 2, y, z);
    jib.add(chord);
  }
  for (let k = 0; k < 13; k++) {
    const dgl = box(0.025, 0.4, 0.025, crane);
    dgl.position.set(-0.2 - k * 0.4, 0.47, 0);
    dgl.rotation.z = k % 2 ? 0.6 : -0.6;
    jib.add(dgl);
  }
  const cj = box(1.7, 0.08, 0.3, crane);
  cj.position.set(0.85, 0.36, 0);
  jib.add(cj);
  const weight = box(0.45, 0.42, 0.42, concreteDark);
  weight.position.set(1.5, 0.2, 0);
  jib.add(weight);
  const peak = box(0.06, 0.9, 0.06, crane, true);
  peak.position.set(0, 0.3, 0);
  jib.add(peak);
  const trolley = new THREE.Group();
  jib.add(trolley);
  trolley.add(box(0.22, 0.08, 0.26, steel));
  const cable = box(0.012, 1, 0.012, steel);
  trolley.add(cable);
  const load = box(1.8, 0.1, 0.5, concrete);
  trolley.add(load);
  const hook = box(0.1, 0.12, 0.1, crane);
  trolley.add(hook);

  // ── Layout & loop ──
  let w = 0, h = 0, stageX = 0.71, stageY = 0.5, wide = true;
  const resize = () => {
    w = window.innerWidth;
    h = window.innerHeight;
    wide = w >= 1024;
    stageX = wide ? (rtl ? 0.29 : 0.71) : 0.5;
    stageY = wide ? 0.52 : 0.7;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, wide ? 1.75 : 1.5));
    renderer.setSize(w, h, false);
    canvas.style.height = `${h}px`;
    camera.aspect = w / h;
    camera.setViewOffset(w, h, (0.5 - stageX) * w, (0.5 - stageY) * h, w, h);
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener("resize", resize);

  let s = storyPosition();
  let last = performance.now();
  let raf = 0;
  let wasVisible = false;
  const target = new THREE.Vector3();

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    s += (storyPosition() - s) * (1 - Math.exp(-dt * 6));
    const vis = buildVisibility(s);
    canvas.style.opacity = vis.toFixed(3);
    if (vis < 0.002) {
      if (wasVisible) renderer.clear();
      wasVisible = false;
      return;
    }
    wasVisible = true;
    const time = now / 1000;

    // Progress through the act: construction runs 0 → 0.86.
    const p = clamp((s - 1.5) / 1.0);
    const build = clamp((p - 0.04) / 0.82);
    const step = 1 / N;
    let topY = base;
    floors.forEach((f, i) => {
      const local = clamp((build - i * step * 0.92) / (step * 1.7));
      const set = easeOut(clamp(local / 0.32));
      f.g.visible = local > 0;
      f.slab.position.y = (1 - set) * 1.4;
      f.slab.scale.setScalar(0.94 + 0.06 * set);
      const rise = ease(clamp((local - 0.28) / 0.3));
      f.cols.forEach((c) => (c.scale.y = Math.max(0.001, rise)));
      const n = f.panels.length;
      f.panels.forEach((pm, k) => {
        const pl = clamp((local - 0.55 - (k / n) * 0.25) / 0.2);
        pm.visible = pl > 0;
        pm.scale.y = Math.max(0.001, easeOut(pl));
      });
      (f.light.material as import("three").MeshBasicMaterial).opacity = lit[i] ? 0.5 * smooth(0.92, 1, local) : 0;
      if (local > 0) topY = base + i * H + T + (H - T) * rise;
    });
    const roofIn = clamp((build - 0.94) / 0.06);
    roof.visible = roofIn > 0;
    roof.position.y = base + N * H + (1 - easeOut(roofIn)) * 1.2;
    if (roofIn > 0) topY = base + N * H + 0.3;

    // Crane climbs to stay ~2.4 above the work, slews towards the slab.
    const mastH = Math.min(SEGS * SEG, Math.ceil((topY + 2.2) / SEG) * SEG);
    mast.forEach((seg, k) => (seg.visible = k * SEG < mastH));
    top.position.y = mastH;
    // The jib runs along local −x; turn it to point from the mast at the tower.
    const toCentre = Math.atan2(-mastZ, mastX);
    top.rotation.y = toCentre + Math.sin(build * Math.PI * N) * 0.22 + Math.sin(time * 0.4) * 0.02;
    const reach = Math.hypot(mastX, mastZ) - 0.2;
    trolley.position.set(-reach, 0.3, 0);
    const working = build < 0.97;
    const hookY = working ? topY + 0.7 + Math.abs(Math.sin(build * Math.PI * N)) * 0.9 : mastH - 0.6;
    const drop = mastH + 0.3 - hookY;
    cable.scale.y = Math.max(0.01, drop);
    cable.position.y = -drop / 2;
    hook.position.y = -drop;
    load.visible = working;
    load.position.y = -drop - 0.12;

    // Camera: from the foundations, around and up to the finished tower.
    const c = ease(p);
    const far = wide ? 1 : 1.45;
    const ang = lerp(-0.95, 0.62, c) + Math.sin(time * 0.25) * 0.015 + (rtl ? 0.0 : 0);
    const rad = lerp(13.5, 21, c) * far;
    const camY = lerp(2.2, 9.5, c);
    camera.position.set(Math.sin(ang) * rad, camY, Math.cos(ang) * rad);
    target.set(0, lerp(1.6, 3.4, c), 0);
    camera.lookAt(target);

    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(frame);

  const onVis = () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };
  document.addEventListener("visibilitychange", onVis);

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("resize", resize);
    document.removeEventListener("visibilitychange", onVis);
    scene.traverse((o) => {
      const m = o as import("three").Mesh;
      m.geometry?.dispose?.();
      const mat = m.material as import("three").Material | import("three").Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
      else mat?.dispose?.();
    });
    envTex.dispose();
    pmrem.dispose();
    renderer.dispose();
  };
}
