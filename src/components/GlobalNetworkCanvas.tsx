"use client";

import React, { useEffect, useRef } from "react";

// ─────────────────────────────────────────────────────────────────────────────
//  DevSmartX — Living AI Universe  (8 layers, full-site)
//
//  Renders behind every page in the app. The visitor travels through a
//  living AI ecosystem from first load to last scroll.
//
//  Layers:
//   1. Breathing atmospheric volumetric glows (3 anchors, independent rhythms)
//   2. Slow-drifting digital grid  (mouse + scroll parallax)
//   3. 160 organic particles  (3 tints, organic velocities, neural mesh)
//   4. 9 neural hubs  (pulsing cores, radiating rings, inter-hub beams)
//   5. 8 circuit traces  (energy pulses travelling the paths)
//   6. 240 tiny stars  (independent twinkle speeds)
//   7. 22 floating data-stream comets  (gradient tails, respawn on death)
//   8. Mouse parallax on ALL layers at different depths
//      Scroll parallax — deeper layers react more, giving true 3-D travel
// ─────────────────────────────────────────────────────────────────────────────

/* ── types ──────────────────────────────────────────────────────────────── */
interface Particle { x:number; y:number; vx:number; vy:number; r:number; baseOp:number; op:number; phase:number; tint:0|1|2 }
interface Star     { x:number; y:number; r:number; phase:number; spd:number }
interface Comet    { x:number; y:number; ang:number; len:number; spd:number; op:number; life:number; maxLife:number }
interface Hub      { nx:number; ny:number; r:number; pp:number; conn:number[] }
interface Trace    { pts:{x:number;y:number}[]; pulse:number; pspd:number; op:number }

/* ── static scene data ──────────────────────────────────────────────────── */
const HUBS: Hub[] = [
  { nx:.82, ny:.08, r:4.5, pp:0.0, conn:[1,4]   },
  { nx:.18, ny:.22, r:3.8, pp:1.1, conn:[0,2,5] },
  { nx:.65, ny:.38, r:3.2, pp:2.3, conn:[1,3,6] },
  { nx:.40, ny:.60, r:4.0, pp:0.7, conn:[2,4,7] },
  { nx:.88, ny:.55, r:3.5, pp:1.8, conn:[0,3,8] },
  { nx:.12, ny:.75, r:3.0, pp:2.9, conn:[1,6]   },
  { nx:.55, ny:.85, r:3.8, pp:0.4, conn:[2,5,7] },
  { nx:.75, ny:.70, r:2.8, pp:1.5, conn:[3,6,8] },
  { nx:.30, ny:.90, r:3.2, pp:2.1, conn:[4,7]   },
];

const TRACES: Trace[] = [
  { pts:[{x:.00,y:.18},{x:.12,y:.18},{x:.18,y:.22}], pulse:.00, pspd:.0014, op:.45 },
  { pts:[{x:.82,y:.08},{x:.90,y:.08},{x:1.0,y:.15}], pulse:.30, pspd:.0018, op:.40 },
  { pts:[{x:.65,y:.38},{x:.75,y:.38},{x:.88,y:.55}], pulse:.60, pspd:.0012, op:.50 },
  { pts:[{x:.00,y:.60},{x:.08,y:.65},{x:.12,y:.75}], pulse:.10, pspd:.0020, op:.35 },
  { pts:[{x:.40,y:1.0},{x:.40,y:.90},{x:.30,y:.90}], pulse:.70, pspd:.0016, op:.42 },
  { pts:[{x:1.0,y:.70},{x:.90,y:.72},{x:.75,y:.70}], pulse:.50, pspd:.0010, op:.38 },
  { pts:[{x:.55,y:.00},{x:.55,y:.12},{x:.65,y:.18}], pulse:.20, pspd:.0022, op:.44 },
  { pts:[{x:.28,y:.00},{x:.22,y:.10},{x:.18,y:.22}], pulse:.90, pspd:.0009, op:.30 },
];

/* ── helpers ─────────────────────────────────────────────────────────────── */
const rand  = (a:number, b:number) => a + Math.random()*(b-a);
const lerp  = (a:number, b:number, t:number) => a+(b-a)*t;
const tint  = (c:0|1|2, a:number) =>
  c===0 ? `rgba(95, 168, 255,${a})`   // cyan
: c===1 ? `rgba(47, 111, 228,${a})`   // electric blue
:          `rgba(200,230,255,${a})`; // near-white

function traceXY(pts:{x:number;y:number}[], t:number, W:number, H:number) {
  const n = pts.length-1;
  const s = Math.min(Math.floor(t*n), n-1);
  const f = t*n - s;
  return { x: lerp(pts[s].x, pts[s+1].x, f)*W, y: lerp(pts[s].y, pts[s+1].y, f)*H };
}

/* ── component ───────────────────────────────────────────────────────────── */
export default function GlobalNetworkCanvas() {
  const cvs = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = cvs.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;

    let W=0, H=0, raf=0, T=0;
    let scrollY=0, scrollV=0, lastScroll=0;   // scrollV = scroll velocity
    let mx=.5, my=.5, tmx=.5, tmy=.5;

    let P:  Particle[] = [];
    let S:  Star[]     = [];
    let C:  Comet[]    = [];
    // deep-copy traces so we mutate pulse safely
    const TR: Trace[] = TRACES.map(t => ({ ...t, pts: t.pts.slice() }));

    /* ── resize ──────────────────────────────────────────────────────────── */
    function resize() {
      W = canvas!.width  = window.innerWidth;
      H = canvas!.height = window.innerHeight;
    }

    /* ── factories ───────────────────────────────────────────────────────── */
    function makeP(): Particle {
      const tint = (Math.random()<.6 ? 0 : Math.random()<.7 ? 1 : 2) as 0|1|2;
      return { x:rand(0,W), y:rand(0,H), vx:rand(-.28,.28), vy:rand(-.28,.28),
               r:rand(.5,2.1), baseOp:rand(.06,.28), op:0, phase:rand(0,Math.PI*2), tint };
    }
    function makeS(): Star {
      return { x:rand(0,W), y:rand(0,H), r:rand(.15,.85), phase:rand(0,Math.PI*2), spd:rand(.4,2.4) };
    }
    function makeC(): Comet {
      return { x:rand(0,W), y:rand(0,H), ang:rand(0,Math.PI*2),
               len:rand(22,65), spd:rand(.4,1.6), op:rand(.08,.22), life:0, maxLife:rand(110,340) };
    }

    function init() {
      P = Array.from({length:160}, makeP);
      S = Array.from({length:240}, makeS);
      C = Array.from({length:22 }, makeC);
    }

    /* ── draw ─────────────────────────────────────────────────────────────── */
    function draw() {
      ctx!.clearRect(0,0,W,H);
      T += .007;

      // smooth mouse
      mx = lerp(mx, tmx, .05);
      my = lerp(my, tmy, .05);
      const DMX = mx-.5, DMY = my-.5;

      // scroll velocity (used for "warp" effect when scrolling fast)
      scrollV = lerp(scrollV, window.scrollY - lastScroll, .15);
      lastScroll = window.scrollY;
      const SC = scrollY * .018;               // base scroll offset
      const warp = Math.min(Math.abs(scrollV) * .012, .6); // 0-0.6

      /* ── L1: Atmospheric glows ──────────────────────────────── */
      const b1 = Math.sin(T*.55)*.5+.5;
      const b2 = Math.sin(T*.38+1.2)*.5+.5;
      const b3 = Math.sin(T*.42+2.5)*.5+.5;

      // Warp brightens glows when scrolling fast
      const wb = warp * .5;

      [[.82+DMX*.04,.07+DMY*.04+SC*.1, .55, 47, 111, 228, .09+b1*.06+wb],
       [.10+DMX*.03,.88+DMY*.03+SC*.05,.44, 95, 168, 255, .07+b2*.05+wb],
       [.50,         .44,               .40, 18, 62,122,  .08+b3*.04+wb]
      ].forEach(([gx,gy,gr,r,g,b,a]) => {
        const gg = ctx!.createRadialGradient(
          (gx as number)*W,(gy as number)*H, 0,
          (gx as number)*W,(gy as number)*H, (gr as number)*W
        );
        gg.addColorStop(0,   `rgba(${r},${g},${b},${a})`);
        gg.addColorStop(.45, `rgba(${r},${g},${b},${(a as number)*.35})`);
        gg.addColorStop(1,   "transparent");
        ctx!.fillStyle = gg; ctx!.fillRect(0,0,W,H);
      });

      /* ── L2: Digital grid ───────────────────────────────────── */
      const GS = 52;
      const gShift = (T*7) % GS;
      const gX = DMX*16 + gShift;
      const gY = DMY*11  - SC*12 + gShift*.6;
      ctx!.save();
      ctx!.strokeStyle = `rgba(47, 111, 228,${.018+warp*.018})`;
      ctx!.lineWidth = .5;
      for (let x = gX % GS - GS; x < W+GS; x+=GS) { ctx!.beginPath(); ctx!.moveTo(x,0); ctx!.lineTo(x,H); ctx!.stroke(); }
      for (let y = gY % GS - GS; y < H+GS; y+=GS) { ctx!.beginPath(); ctx!.moveTo(0,y); ctx!.lineTo(W,y); ctx!.stroke(); }
      ctx!.restore();

      /* ── L3: Particles + neural mesh ───────────────────────── */
      const PX = DMX*22, PY = DMY*15 - SC*65;
      const CONN = 195;

      // connections
      for (let i=0; i<P.length; i++) {
        const a=P[i], ax=a.x+PX*.5, ay=a.y+PY*.5;
        for (let j=i+1; j<P.length; j++) {
          const b=P[j], dx=ax-(b.x+PX*.5), dy=ay-(b.y+PY*.5);
          const d=Math.sqrt(dx*dx+dy*dy);
          if (d<CONN) {
            ctx!.beginPath(); ctx!.moveTo(ax,ay); ctx!.lineTo(b.x+PX*.5,b.y+PY*.5);
            ctx!.strokeStyle=`rgba(47, 111, 228,${(1-d/CONN)*.082})`; ctx!.lineWidth=.58; ctx!.stroke();
          }
        }
      }
      // particles
      P.forEach(p => {
        p.x+=p.vx; p.y+=p.vy;
        if (p.x<-20) p.x=W+20; if (p.x>W+20) p.x=-20;
        if (p.y<-20) p.y=H+20; if (p.y>H+20) p.y=-20;
        const tw = Math.sin(T*1.7+p.phase)*.4+.6;
        p.op = lerp(p.op, p.baseOp*tw, .04);
        const depth = .4+p.r*.12;
        ctx!.beginPath(); ctx!.arc(p.x+PX*depth, p.y+PY*depth, p.r*(1+warp*.3), 0, Math.PI*2);
        ctx!.fillStyle = tint(p.tint, p.op); ctx!.fill();
      });

      /* ── L4: Neural hubs ────────────────────────────────────── */
      const HX = DMX*30, HY = DMY*22 - SC*42;
      HUBS.forEach((h,i) => {
        const hx=h.nx*W+HX, hy=h.ny*H+HY;
        const pv = Math.sin(T*1.35+h.pp)*.5+.5;
        // beams to connected hubs
        h.conn.forEach(j => {
          if (j<=i) return;
          const o=HUBS[j], ox=o.nx*W+HX, oy=o.ny*H+HY;
          const ba=.055+Math.sin(T*.9+h.pp)*.025;
          ctx!.beginPath(); ctx!.moveTo(hx,hy); ctx!.lineTo(ox,oy);
          ctx!.strokeStyle=`rgba(47, 111, 228,${ba})`; ctx!.lineWidth=.8; ctx!.stroke();
        });
        // outer ring
        ctx!.beginPath(); ctx!.arc(hx,hy, h.r*3.6+pv*11+warp*8, 0, Math.PI*2);
        ctx!.strokeStyle=`rgba(95, 168, 255,${.06+pv*.07+warp*.04})`; ctx!.lineWidth=.8; ctx!.stroke();
        // glow
        const hg=ctx!.createRadialGradient(hx,hy,0,hx,hy, h.r*7+pv*12);
        hg.addColorStop(0, `rgba(95, 168, 255,${.14+pv*.10})`);
        hg.addColorStop(.5,`rgba(47, 111, 228,${.05+pv*.04})`);
        hg.addColorStop(1, "transparent");
        ctx!.fillStyle=hg; ctx!.beginPath(); ctx!.arc(hx,hy, h.r*7+pv*12, 0, Math.PI*2); ctx!.fill();
        // core
        ctx!.beginPath(); ctx!.arc(hx,hy, h.r*(.6+pv*.4), 0, Math.PI*2);
        ctx!.fillStyle=`rgba(200,240,255,${.6+pv*.35})`; ctx!.fill();
      });

      /* ── L5: Circuit traces + energy pulses ─────────────────── */
      const CX = DMX*14, CY = DMY*10 - SC*26;
      TR.forEach(tr => {
        const shifted = tr.pts.map(p => ({x: p.x + CX/W, y: p.y + CY/H}));
        // draw path
        const sc0 = shifted[0];
        ctx!.beginPath(); ctx!.moveTo(sc0.x*W, sc0.y*H);
        for (let k=1; k<shifted.length; k++) ctx!.lineTo(shifted[k].x*W, shifted[k].y*H);
        ctx!.strokeStyle=`rgba(47, 111, 228,${tr.op*.55})`; ctx!.lineWidth=.85; ctx!.stroke();
        // pulse
        tr.pulse = (tr.pulse + tr.pspd*(1+warp*.8)) % 1;
        const cp = traceXY(shifted, tr.pulse, W, H);
        const pg=ctx!.createRadialGradient(cp.x,cp.y,0,cp.x,cp.y,9);
        pg.addColorStop(0,  "rgba(95, 168, 255,.9)"); pg.addColorStop(.5,"rgba(47, 111, 228,.28)"); pg.addColorStop(1,"transparent");
        ctx!.fillStyle=pg; ctx!.beginPath(); ctx!.arc(cp.x,cp.y,9,0,Math.PI*2); ctx!.fill();
        ctx!.beginPath(); ctx!.arc(cp.x,cp.y,2.2,0,Math.PI*2); ctx!.fillStyle="rgba(220,245,255,.95)"; ctx!.fill();
      });

      /* ── L6: Stars ──────────────────────────────────────────── */
      const SX=DMX*8, SY=DMY*5-SC*14;
      S.forEach(s => {
        const tw=Math.sin(T*s.spd+s.phase)*.5+.5;
        ctx!.beginPath(); ctx!.arc(s.x+SX, s.y+SY, s.r*(1+warp*.4), 0, Math.PI*2);
        ctx!.fillStyle=`rgba(200,230,255,${tw*.45})`; ctx!.fill();
      });

      /* ── L7: Comets (data streams) ──────────────────────────── */
      const DX=DMX*18, DY=DMY*12-SC*32;
      C.forEach((c,k) => {
        c.life++;
        c.x+=Math.cos(c.ang)*c.spd;
        c.y+=Math.sin(c.ang)*c.spd;
        const lr=c.life/c.maxLife;
        const fa=c.op*Math.sin(lr*Math.PI);
        ctx!.save();
        ctx!.translate(c.x+DX, c.y+DY);
        ctx!.rotate(c.ang);
        const cg=ctx!.createLinearGradient(-c.len,0,0,0);
        cg.addColorStop(0,"transparent");
        cg.addColorStop(.5,`rgba(95, 168, 255,${fa})`);
        cg.addColorStop(1, `rgba(200,240,255,${fa*.7})`);
        ctx!.strokeStyle=cg; ctx!.lineWidth=.9;
        ctx!.beginPath(); ctx!.moveTo(-c.len,0); ctx!.lineTo(0,0); ctx!.stroke();
        ctx!.restore();
        if (c.life>=c.maxLife) C[k]=makeC();
      });

      /* ── Scroll-warp streak overlay ─────────────────────────── */
      if (warp > .08) {
        ctx!.save();
        ctx!.globalAlpha = warp * .18;
        const wg = ctx!.createLinearGradient(0, 0, 0, H);
        wg.addColorStop(0,   "transparent");
        wg.addColorStop(.5,  "rgba(47, 111, 228,.12)");
        wg.addColorStop(1,   "transparent");
        ctx!.fillStyle = wg;
        ctx!.fillRect(0, 0, W, H);
        ctx!.restore();
      }
    }

    function tick() { draw(); raf = requestAnimationFrame(tick); }

    const onScroll   = () => { scrollY = window.scrollY; };
    const onMouse    = (e:MouseEvent) => { tmx=e.clientX/window.innerWidth; tmy=e.clientY/window.innerHeight; };
    const onTouch    = (e:TouchEvent) => { tmx=e.touches[0].clientX/window.innerWidth; tmy=e.touches[0].clientY/window.innerHeight; };

    resize(); init(); tick();
    window.addEventListener("resize",    resize,   {passive:true});
    window.addEventListener("scroll",    onScroll, {passive:true});
    window.addEventListener("mousemove", onMouse,  {passive:true});
    window.addEventListener("touchmove", onTouch,  {passive:true});

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize",    resize);
      window.removeEventListener("scroll",    onScroll);
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("touchmove", onTouch);
    };
  }, []);

  return (
    <canvas
      ref={cvs}
      className="fixed inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 0 }}
      aria-hidden="true"
    />
  );
}
