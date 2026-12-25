"use client";

import { useEffect, useRef } from "react";

// ─────────────────────────────────────────────────────────────────────────────
//  Act 2 — "Build": a real 3D AI processor assembled by the scroll.
//
//  The scroll bar is the playhead, like a product film: the chip starts as an
//  exploded view (board, package, silicon die, heat-spreader lid) turning in
//  the air; scrolling brings the layers down onto each other, the lid locks,
//  and the chip boots: light runs out along the traces to the memory around
//  it. Scroll back and it comes apart again.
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
type RoundedBox = typeof import("three/examples/jsm/geometries/RoundedBoxGeometry.js").RoundedBoxGeometry;
type Room = typeof import("three/examples/jsm/environments/RoomEnvironment.js").RoomEnvironment;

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
        const [THREE, room, rounded] = await Promise.all([
          import("three"),
          import("three/examples/jsm/environments/RoomEnvironment.js"),
          import("three/examples/jsm/geometries/RoundedBoxGeometry.js"),
        ]);
        if (disposed) return;
        try {
          stop = run(THREE, room.RoomEnvironment, rounded.RoundedBoxGeometry, canvas);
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

/** A small seeded random, so the board looks the same on every visit. */
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function run(THREE: Three, RoomEnvironment: Room, RoundedBoxGeometry: RoundedBox, canvas: HTMLCanvasElement) {
  const rtl = document.documentElement.dir === "rtl";
  const rand = rng(7);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.7;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

  // ── Light: a soft key from above, brand-blue rims from the sides ──
  scene.add(new THREE.HemisphereLight(0x9cc8ff, 0x05080d, 0.35));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(4, 10, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 30 });
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  scene.add(key);
  const rimA = new THREE.DirectionalLight(0x4f9bff, 2.6);
  rimA.position.set(-8, 3, -4);
  scene.add(rimA);
  const rimB = new THREE.DirectionalLight(0x8a6cff, 1.2);
  rimB.position.set(7, 2, -6);
  scene.add(rimB);
  const core = new THREE.PointLight(0x3d8bff, 0, 6, 2); // the chip's own glow when it boots
  core.position.set(0, 1.1, 0);
  scene.add(core);

  // ── Textures drawn on canvases (no downloads) ──
  const tex = (size: number, draw: (g: CanvasRenderingContext2D, s: number) => void, srgb = true) => {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    draw(c.getContext("2d")!, size);
    const t = new THREE.CanvasTexture(c);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  // Board fades out at its edges, so the board has no hard border on the page.
  const boardAlpha = tex(256, (g, s) => {
    const gr = g.createRadialGradient(s / 2, s / 2, s * 0.18, s / 2, s / 2, s / 2);
    gr.addColorStop(0, "#fff");
    gr.addColorStop(0.55, "#fff");
    gr.addColorStop(1, "#000");
    g.fillStyle = gr;
    g.fillRect(0, 0, s, s);
  }, false);
  // The silicon die: a fine grid of cores and the blue lines of a network.
  const dieTex = tex(1024, (g, s) => {
    g.fillStyle = "#0a0f1c";
    g.fillRect(0, 0, s, s);
    const cells = 8, cw = s / cells;
    for (let i = 0; i < cells; i++) for (let j = 0; j < cells; j++) {
      g.fillStyle = (i + j) % 3 ? "#121a2e" : "#16223c";
      g.fillRect(i * cw + 6, j * cw + 6, cw - 12, cw - 12);
      g.strokeStyle = "rgba(120,170,255,0.18)";
      g.lineWidth = 1;
      for (let k = 1; k < 6; k++) {
        g.beginPath();
        g.moveTo(i * cw + 10, j * cw + (k * cw) / 6);
        g.lineTo(i * cw + cw - 10, j * cw + (k * cw) / 6);
        g.stroke();
      }
    }
  });
  const dieGlow = tex(1024, (g, s) => {
    g.fillStyle = "#000";
    g.fillRect(0, 0, s, s);
    const nodes: [number, number][] = [];
    const r = rng(3);
    for (let k = 0; k < 46; k++) nodes.push([s * (0.08 + r() * 0.84), s * (0.08 + r() * 0.84)]);
    g.strokeStyle = "#3d8bff";
    g.lineWidth = 3;
    g.shadowColor = "#5fa8ff";
    g.shadowBlur = 14;
    nodes.forEach(([x, y], k) => {
      for (let m = k + 1; m < nodes.length; m++) {
        const [x2, y2] = nodes[m];
        if (Math.hypot(x - x2, y - y2) < s * 0.17) {
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x2, y2);
          g.stroke();
        }
      }
    });
    g.fillStyle = "#9cc8ff";
    nodes.forEach(([x, y]) => {
      g.beginPath();
      g.arc(x, y, 7, 0, Math.PI * 2);
      g.fill();
    });
  });
  // The lid: brushed metal with the maker's mark engraved.
  const drawLid = (g: CanvasRenderingContext2D, s: number, logo?: HTMLImageElement) => {
    const gr = g.createLinearGradient(0, 0, s, s);
    gr.addColorStop(0, "#9aa3ae");
    gr.addColorStop(0.5, "#c9d0d8");
    gr.addColorStop(1, "#8c95a1");
    g.fillStyle = gr;
    g.fillRect(0, 0, s, s);
    const r = rng(11);
    for (let k = 0; k < 900; k++) {
      g.strokeStyle = `rgba(255,255,255,${0.03 + r() * 0.05})`;
      const y = r() * s;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(s, y + (r() - 0.5) * 4);
      g.stroke();
    }
    g.fillStyle = "rgba(14,20,32,0.86)";
    g.textAlign = "center";
    if (logo) {
      const w = s * 0.44, h = (w * logo.height) / logo.width;
      g.globalAlpha = 1;
      g.filter = "brightness(0.18)";
      g.drawImage(logo, s / 2 - w / 2, s * 0.3 - h / 2, w, h);
      g.filter = "none";
    } else {
      g.font = `800 ${s * 0.13}px system-ui, sans-serif`;
      g.fillText("DevX", s / 2, s * 0.36);
    }
    g.font = `700 ${s * 0.07}px system-ui, sans-serif`;
    g.fillText("AI · CORE", s / 2, s * 0.62);
    g.font = `500 ${s * 0.035}px ui-monospace, monospace`;
    g.fillStyle = "rgba(20,28,40,0.55)";
    g.fillText("DSX-01  ·  SOFTWARE · WEB · MOBILE", s / 2, s * 0.73);
    g.fillText("DEVSMARTX.COM", s / 2, s * 0.79);
  };
  const lidCanvas = document.createElement("canvas");
  lidCanvas.width = lidCanvas.height = 1024;
  drawLid(lidCanvas.getContext("2d")!, 1024);
  const lidTex = new THREE.CanvasTexture(lidCanvas);
  lidTex.colorSpace = THREE.SRGBColorSpace;
  lidTex.anisotropy = 8;
  const logo = new Image();
  logo.onload = () => {
    drawLid(lidCanvas.getContext("2d")!, 1024, logo);
    lidTex.needsUpdate = true;
  };
  logo.src = "/logo-mark.webp";

  // ── Materials ──
  const boardMat = new THREE.MeshPhysicalMaterial({
    color: 0x0a1626, roughness: 0.55, metalness: 0.1, clearcoat: 0.6, clearcoatRoughness: 0.35,
    transparent: true, alphaMap: boardAlpha, depthWrite: false,
  });
  const copper = new THREE.MeshStandardMaterial({ color: 0xb8894a, roughness: 0.35, metalness: 1 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xe8c063, roughness: 0.22, metalness: 1 });
  const substrateMat = new THREE.MeshPhysicalMaterial({ color: 0x0f2b22, roughness: 0.5, metalness: 0.1, clearcoat: 0.8 });
  const dieMat = new THREE.MeshPhysicalMaterial({
    map: dieTex, roughness: 0.12, metalness: 0.7, iridescence: 1, iridescenceIOR: 1.6,
    iridescenceThicknessRange: [180, 620], emissive: 0xffffff, emissiveMap: dieGlow, emissiveIntensity: 0.6,
  });
  const lidMat = new THREE.MeshStandardMaterial({ map: lidTex, roughness: 0.32, metalness: 0.95 });
  const lidSide = new THREE.MeshStandardMaterial({ color: 0xaab3be, roughness: 0.3, metalness: 1 });
  const blackChip = new THREE.MeshStandardMaterial({ color: 0x111418, roughness: 0.6, metalness: 0.2 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0x9aa4b2, roughness: 0.3, metalness: 0.9 });
  const pulseMat = new THREE.MeshBasicMaterial({ color: 0x5fa8ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x3d8bff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });

  const shadowed = <T extends import("three").Mesh>(m: T) => {
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };

  // ── The board ──
  const BOARD = 9.5;
  const board = new THREE.Mesh(new THREE.BoxGeometry(BOARD, 0.12, BOARD), boardMat);
  board.position.y = -0.06;
  board.receiveShadow = true;
  scene.add(board);

  // Copper traces leaving the socket on four sides, with a 45° jog.
  interface Trace { meshes: import("three").Mesh[]; pulse: import("three").Mesh; len: number; dir: [number, number] }
  const traces: Trace[] = [];
  const traceGeo = new THREE.BoxGeometry(1, 0.012, 0.035);
  const PINS = 11, HALF = 1.85;
  for (let side = 0; side < 4; side++) {
    const dir: [number, number] = side === 0 ? [0, -1] : side === 1 ? [1, 0] : side === 2 ? [0, 1] : [-1, 0];
    const perp: [number, number] = [-dir[1], dir[0]];
    for (let k = 0; k < PINS; k++) {
      const o = -1.5 + (3 * k) / (PINS - 1);
      const len1 = 0.4 + rand() * 0.6, len2 = 0.5 + rand() * 1.1;
      const jog = (k < PINS / 2 ? -1 : 1) * (0.25 + rand() * 0.35);
      const p0: [number, number] = [dir[0] * HALF + perp[0] * o, dir[1] * HALF + perp[1] * o];
      const p1: [number, number] = [p0[0] + dir[0] * len1, p0[1] + dir[1] * len1];
      const p2: [number, number] = [p1[0] + dir[0] * Math.abs(jog) + perp[0] * jog, p1[1] + dir[1] * Math.abs(jog) + perp[1] * jog];
      const p3: [number, number] = [p2[0] + dir[0] * len2, p2[1] + dir[1] * len2];
      const meshes: import("three").Mesh[] = [];
      let total = 0;
      for (const [a, b] of [[p0, p1], [p1, p2], [p2, p3]] as [[number, number], [number, number]][]) {
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const m = new THREE.Mesh(traceGeo, copper);
        m.scale.x = l + 0.03;
        m.position.set((a[0] + b[0]) / 2, 0.006, (a[1] + b[1]) / 2);
        m.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]);
        m.receiveShadow = true;
        scene.add(m);
        meshes.push(m);
        total += l;
      }
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.014, 16), gold);
      pad.position.set(p3[0], 0.007, p3[1]);
      scene.add(pad);
      // A short streak of light that travels the trace when the chip boots.
      const pulse = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.02, 0.06), pulseMat.clone());
      pulse.position.y = 0.02;
      scene.add(pulse);
      traces.push({ meshes: [...meshes, pad], pulse, len: total, dir });
      (pulse.userData as { path: [number, number][] }).path = [p0, p1, p2, p3];
    }
  }

  // Memory modules and small parts around the processor.
  const parts = new THREE.Group();
  scene.add(parts);
  for (const [x, z, rot] of [[-3.3, -1.0, 1], [3.3, 1.0, 1], [-1.1, 3.3, 0], [1.1, -3.3, 0]] as [number, number, number][]) {
    const m = shadowed(new THREE.Mesh(new RoundedBoxGeometry(1.5, 0.14, 0.9, 2, 0.03), blackChip));
    m.position.set(x, 0.07, z);
    m.rotation.y = rot * Math.PI / 2;
    parts.add(m);
  }
  for (let k = 0; k < 14; k++) {
    const ang = (k / 14) * Math.PI * 2 + 0.2;
    const r = 2.55 + (k % 2) * 0.25;
    const cap = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.32, 24), capMat));
    cap.position.set(Math.cos(ang) * r * 1.15, 0.16, Math.sin(ang) * r);
    if (Math.hypot(Math.abs(cap.position.x) - 3.3, Math.abs(cap.position.z) - 1.0) < 1.0 || Math.hypot(Math.abs(cap.position.x) - 1.1, Math.abs(cap.position.z) - 3.3) < 1.0) continue; // keep clear of the memory
    parts.add(cap);
  }

  // ── The processor: socket balls, package, die and lid ──
  const chip = new THREE.Group();
  scene.add(chip);
  const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 10, 8), gold, 23 * 23);
  {
    const m = new THREE.Matrix4();
    let i = 0;
    for (let a = 0; a < 23; a++) for (let b = 0; b < 23; b++) {
      m.makeTranslation(-1.65 + a * 0.15, 0.045, -1.65 + b * 0.15);
      balls.setMatrixAt(i++, m);
    }
  }
  chip.add(balls);
  const substrate = new THREE.Group();
  const subMesh = shadowed(new THREE.Mesh(new RoundedBoxGeometry(3.7, 0.16, 3.7, 3, 0.04), substrateMat));
  subMesh.position.y = 0.08;
  substrate.add(subMesh);
  for (let k = 0; k < 16; k++) { // tiny capacitors on the package
    const s = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 0.05), gold));
    const side = k % 4, o = -1.2 + Math.floor(k / 4) * 0.8;
    s.position.set(side < 2 ? o : (side === 2 ? 1.62 : -1.62), 0.185, side < 2 ? (side ? 1.62 : -1.62) : o);
    substrate.add(s);
  }
  chip.add(substrate);
  const die = shadowed(new THREE.Mesh(new RoundedBoxGeometry(1.7, 0.08, 1.7, 2, 0.015), [lidSide, lidSide, dieMat, lidSide, lidSide, lidSide]));
  chip.add(die);
  const lid = new THREE.Group();
  const lidMesh = shadowed(new THREE.Mesh(new RoundedBoxGeometry(3.2, 0.2, 3.2, 4, 0.05), lidSide));
  lid.add(lidMesh);
  const lidTop = new THREE.Mesh(new THREE.PlaneGeometry(3.08, 3.08), lidMat);
  lidTop.rotation.x = -Math.PI / 2;
  lidTop.position.y = 0.101;
  lid.add(lidTop);
  chip.add(lid);
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.95, 2.25, 4, 1), ringMat);
  ring.rotation.set(-Math.PI / 2, 0, Math.PI / 4);
  ring.position.y = 0.012;
  scene.add(ring);

  // Resting heights (assembled) and where each layer floats in the exploded view.
  const REST = { sub: 0.09, die: 0.25, lid: 0.3 };
  const LIFT = { sub: 1.3, die: 2.6, lid: 3.9 };

  // ── Layout & loop ──
  let w = 0, h = 0, stageX = 0.71, stageY = 0.5, wide = true;
  const resize = () => {
    w = window.innerWidth;
    h = window.innerHeight;
    wide = w >= 1024;
    stageX = wide ? (rtl ? 0.29 : 0.71) : 0.5;
    stageY = wide ? 0.54 : 0.7;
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

    // p: 0 → 1 across the act. Assembly 0.12 → 0.7, boot 0.66 → 0.86.
    const p = clamp((s - 1.5) / 1.0);
    const aSub = easeOut(smooth(0.1, 0.36, p));
    const aDie = easeOut(smooth(0.26, 0.52, p));
    const aLid = easeOut(smooth(0.46, 0.7, p));
    const boot = smooth(0.66, 0.86, p);
    const hover = (a: number, ph: number) => (1 - a) * Math.sin(time * 1.2 + ph) * 0.06;
    substrate.position.y = REST.sub + LIFT.sub * (1 - aSub) + hover(aSub, 0);
    substrate.rotation.y = (1 - aSub) * 0.35;
    die.position.y = REST.die + LIFT.die * (1 - aDie) + hover(aDie, 1);
    die.rotation.y = (1 - aDie) * -0.5;
    lid.position.y = REST.lid + LIFT.lid * (1 - aLid) + hover(aLid, 2);
    lid.rotation.y = (1 - aLid) * 0.6;
    balls.position.y = (1 - aSub) * 0.65;
    dieMat.emissiveIntensity = 0.35 + 0.9 * (1 - aLid) * smooth(0.2, 0.45, p);

    // Boot: the socket ring lights, then pulses run outwards along the traces.
    ringMat.opacity = boot * (0.55 + 0.25 * Math.sin(time * 3));
    core.intensity = boot * 6;
    traces.forEach((t, i) => {
      const path = (t.pulse.userData as { path: [number, number][] }).path;
      const mat = t.pulse.material as import("three").MeshBasicMaterial;
      if (boot <= 0) {
        mat.opacity = 0;
        return;
      }
      // position along the path, looping, each trace offset in time
      const u = ((time * 0.45 + i * 0.137) % 1) * t.len;
      let acc = 0;
      for (let k = 0; k < 3; k++) {
        const a = path[k], b = path[k + 1];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (u <= acc + l || k === 2) {
          const f = clamp((u - acc) / l);
          t.pulse.position.set(lerp(a[0], b[0], f), 0.02, lerp(a[1], b[1], f));
          t.pulse.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]);
          break;
        }
        acc += l;
      }
      mat.opacity = boot * 0.9 * Math.sin(Math.PI * (u / t.len));
    });

    // Camera: close on the exploded stack, then round and up over the board.
    const c = ease(p);
    const far = wide ? 1 : 1.5;
    const ang = lerp(-0.75, 0.55, c) + Math.sin(time * 0.25) * 0.02;
    const rad = lerp(11.5, 13.5, c) * far;
    const camY = lerp(4.6, 9.2, c);
    camera.position.set(Math.sin(ang) * rad, camY, Math.cos(ang) * rad);
    target.set(0, lerp(1.7, 0.2, smooth(0.1, 0.8, p)), 0);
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
    [boardAlpha, dieTex, dieGlow, lidTex].forEach((t) => t.dispose());
    envTex.dispose();
    pmrem.dispose();
    renderer.dispose();
  };
}
