"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useLocale } from "next-intl";
import { ArrowDown, ArrowLeft, ArrowRight, Bed, Bell, BatteryCharging, ChevronLeft, ChevronRight, DoorOpen, Droplets, Mic, MicOff, PhoneOff, ScanFace, ShieldCheck, X, Check, Clapperboard, Home, Lightbulb, Minus, Moon, Plus, Sofa, Sprout, SunMedium, Sunset, Waves, Zap, Tent, LogOut } from "lucide-react";
import { labPiece } from "@/content/lab";
import { whatsappLink } from "@/content/site";
import LiquidGlass from "./LiquidGlass";
import type { Shot, Villa, Zone } from "./dar-scene";
import "./dar.css";

const PW = 390, PH = 844, BEZEL = 11;
const ZONES: { id: Zone; icon: typeof Sofa; en: string; ar: string }[] = [
  { id: "living", icon: Sofa, en: "Living room", ar: "الصالة" },
  { id: "bed", icon: Bed, en: "Bedroom", ar: "أوضة النوم" },
  { id: "roof", icon: Tent, en: "Roof", ar: "الروف" },
  { id: "garden", icon: Sprout, en: "Garden", ar: "الجنينة" },
];
const SCENES: { id: string; icon: typeof Sofa; en: string; ar: string; hour: number; on: Zone[] }[] = [
  { id: "morning", icon: SunMedium, en: "Morning", ar: "الصبح", hour: 9.5, on: [] },
  { id: "evening", icon: Sunset, en: "Evening", ar: "المغرب", hour: 19.4, on: ["living", "bed", "roof", "garden", "pool"] },
  { id: "film", icon: Clapperboard, en: "Film night", ar: "سهرة فيلم", hour: 21.5, on: ["pool", "garden"] },
  { id: "sleep", icon: Moon, en: "Sleep", ar: "نوم", hour: 23.5, on: ["bed"] },
  { id: "away", icon: LogOut, en: "Away", ar: "بره البيت", hour: 22, on: ["garden"] },
];
const TABS: { id: Shot; icon: typeof Sofa; en: string; ar: string }[] = [
  { id: "home", icon: Home, en: "Home", ar: "البيت" },
  { id: "living", icon: Sofa, en: "Living", ar: "الصالة" },
  { id: "pool", icon: Waves, en: "Pool", ar: "البيسين" },
  { id: "energy", icon: Zap, en: "Energy", ar: "الطاقة" },
];
const ORDER: Shot[] = ["home", "living", "pool", "energy"];
const WELCOME = [
  { en: ["Your whole house", "fits in your hand"], ar: ["بيتك كله", "في إيدك"], pen: "Lights, climate, pool and gate, all in one place.", par: "النور والتكييف والبيسين والبوابة، كله في مكان واحد." },
  { en: ["Scroll,", "and walk inside"], ar: ["اسكرول،", "وامشي جوه"], pen: "From the garden to the living room, out to the pool and up on the roof.", par: "من الجنينة للصالة، وبعدها البيسين، لحد فوق السطح." },
  { en: ["The light", "follows your mood"], ar: ["النور", "على مزاجك"], pen: "Slide the hour and watch the evening arrive.", par: "حرّك الساعة وشوف المغرب وهو بييجي." },
];
const NEWS = [
  { icon: DoorOpen, en: "Delivery at the gate", ar: "مندوب على البوابة", ten: "Now", tar: "دلوقتي", door: true },
  { icon: Droplets, en: "The pool reached 28°", ar: "مية البيسين وصلت 28°", ten: "20 min ago", tar: "من 20 دقيقة", door: false },
  { icon: BatteryCharging, en: "Solar battery is full", ar: "بطارية الطاقة الشمسية اتملت", ten: "2 h ago", tar: "من ساعتين", door: false },
  { icon: ShieldCheck, en: "All doors locked", ar: "كل الأبواب مقفولة", ten: "This morning", tar: "الصبح", door: false },
];
const WEEK = [14, 17, 12, 19, 16, 22, 15];

export default function DarExperience() {
  const locale = useLocale();
  const ar = locale === "ar";
  const T = (en: string, a: string) => (ar ? a : en);
  const N = (o: { en: string; ar: string }) => (ar ? o.ar : o.en);
  const piece = labPiece("dar");

  const root = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const villa = useRef<Villa | null>(null);
  const [scale, setScale] = useState(0.86);
  const [ready, setReady] = useState(false);
  const secs = useRef<(HTMLElement | null)[]>([]);
  const glide = useRef(0);
  const [welcome, setWelcome] = useState<number | null>(0);
  const [unlocking, setUnlocking] = useState(false);
  const [screen, setScreen] = useState<"" | "door" | "news">("");
  const [muted, setMuted] = useState(false);
  const [gate, setGate] = useState(false);
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState<Shot>("home");
  const [hour, setHour] = useState(19.4);
  const [on, setOn] = useState<Record<Zone, boolean>>({ living: true, bed: true, roof: true, garden: true, pool: true });
  const [scene, setScene] = useState("evening");
  const [temp, setTemp] = useState(23);
  const [pool, setPool] = useState(28);
  const [warm, setWarm] = useState(70);

  // The phone is laid out at 390×844 and scaled to the room it has.
  useEffect(() => {
    const el = slot.current!;
    const ro = new ResizeObserver(() => {
      const s = Math.min(el.clientWidth / (PW + BEZEL * 2), el.clientHeight / (PH + BEZEL * 2), 1.15);
      setScale(s);
      villa.current?.resize(PW, PH, s);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ready]);

  useEffect(() => {
    let dead = false, raf = 0, last = 0, visible = true;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cv = canvas.current!;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(cv);
    (async () => {
      try {
        const { createVilla } = await import("./dar-scene");
        if (dead) return;
        const v = await createVilla(cv, { still });
        if (dead) { v.dispose(); return; }
        villa.current = v;
        v.resize(PW, PH, 1);
        const loop = (t: number) => {
          raf = requestAnimationFrame(loop);
          const dt = Math.min(0.1, (t - last) / 1000 || 0.016); last = t;
          if (visible) v.render(still ? 0 : t / 1000, dt);
        };
        raf = requestAnimationFrame(loop);
        setReady(true);
      } catch (e) { console.error("DAR scene could not start", e); setFailed(true); }
    })();
    const move = (e: PointerEvent) => { villa.current?.setSway((e.clientX / window.innerWidth) * 2 - 1); };
    window.addEventListener("pointermove", move, { passive: true });
    return () => { dead = true; cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("pointermove", move); villa.current?.dispose(); villa.current = null; };
  }, []);

  useEffect(() => { villa.current?.setHour(hour); }, [hour, ready]);
  useEffect(() => { villa.current?.setWarmth(warm / 100); }, [warm, ready]);
  useEffect(() => { (Object.keys(on) as Zone[]).forEach((z) => villa.current?.setZone(z, on[z])); }, [on, ready]);

  // The scrollbar is the camera's path: each room has its stretch of cards, and the space between two rooms is the walk.
  const marks = () => secs.current.slice(0, 3).map((el, i) => [el!.offsetTop + el!.offsetHeight - PH * 0.62, secs.current[i + 1]!.offsetTop]);
  const onScroll = () => {
    const s = scroller.current!, y = s.scrollTop;
    let at = 0;
    marks().forEach(([from, to], i) => { if (y > from) at = i + Math.min(1, (y - from) / Math.max(1, to - from)); });
    villa.current?.setTour(at);
    secs.current.forEach((el) => el?.style.setProperty("--q", String(Math.min(1, Math.max(0, (y - el.offsetTop) / 180)))));
    setTab(ORDER[Math.round(at)]);
  };
  const stopGlide = () => cancelAnimationFrame(glide.current);
  const go = (to: Shot) => {
    const s = scroller.current!, from = s.scrollTop, end = secs.current[ORDER.indexOf(to)]!.offsetTop, d = end - from;
    stopGlide();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { s.scrollTop = end; return; }
    const ms = 700 + Math.min(4200, Math.abs(d) * 1.05), t0 = performance.now();
    const step = (t: number) => { const u = Math.min(1, (t - t0) / ms), e = u < 0.5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2; s.scrollTop = from + d * e; if (u < 1) glide.current = requestAnimationFrame(step); };
    glide.current = requestAnimationFrame(step);
  };
  useEffect(() => stopGlide, []);
  const enter = () => { setUnlocking(true); setTimeout(() => { setWelcome(null); setUnlocking(false); }, 1100); };
  const openGate = () => { setGate(true); setTimeout(() => setScreen(""), 1500); setTimeout(() => setGate(false), 9000); };
  const toggle = (z: Zone) => { setOn((o) => ({ ...o, [z]: !o[z] })); setScene(""); };
  const pick = (s: (typeof SCENES)[number]) => {
    setScene(s.id); setHour(s.hour);
    setOn({ living: false, bed: false, roof: false, garden: false, pool: false, ...Object.fromEntries(s.on.map((z) => [z, true])) });
  };

  const clock = `${String(Math.floor(hour) % 24).padStart(2, "0")}:${String(Math.floor((hour % 1) * 60)).padStart(2, "0")}`;
  const lit = Object.values(on).filter(Boolean).length;
  const mood = hour < 11 ? "day" : hour < 16.5 ? "day" : hour < 20.2 ? "dusk" : "night";
  const greeting = hour < 12 ? T("Good morning", "صباح الخير") : hour < 17 ? T("Good afternoon", "نهارك سعيد") : T("Good evening", "مساء الخير");
  const Back = ar ? ArrowRight : ArrowLeft;

  const stepper = (value: number, set: (n: number) => void, min: number, max: number, label: string) => (
    <div className="dar-step">
      <button type="button" aria-label={T(`Lower ${label}`, `قلّل ${label}`)} disabled={value <= min} onClick={() => set(value - 1)}><Minus size={20} /></button>
      <output aria-live="polite">{value}°</output>
      <button type="button" aria-label={T(`Raise ${label}`, `زوّد ${label}`)} disabled={value >= max} onClick={() => set(value + 1)}><Plus size={20} /></button>
    </div>
  );
  const light = (z: Zone, name: string, Icon: typeof Sofa) => (
    <button key={z} type="button" role="switch" aria-checked={on[z]} className="dar-tile" onClick={() => toggle(z)}>
      <LiquidGlass radius={26} rim={18} bend={46}>
        <span className="dar-ic"><Icon size={20} /></span>
        <span className="dar-tn">{name}</span>
        <span className="dar-ts">{on[z] ? T("On", "منوّر") : T("Off", "مطفي")}</span>
      </LiquidGlass>
    </button>
  );
  const Fwd = ar ? ChevronLeft : ChevronRight;
  const next = (to: Shot, en: string, a: string) => <button type="button" className="dar-go" onClick={() => go(to)}><span>{T(en, a)}</span><ArrowDown size={18} /></button>;
  const pass = (en: string, a: string) => <div className="dar-pass" aria-hidden="true"><span>{T(en, a)}<ArrowDown size={16} /></span></div>;
  const sunCard = (
    <LiquidGlass className="dar-card">
      <div className="dar-ch"><span>{T("Time of day", "وقت اليوم")}</span><b dir="ltr">{clock}</b></div>
      <input type="range" dir="ltr" min={6} max={24} step={0.1} value={hour} aria-label={T("Time of day", "وقت اليوم")} onChange={(e) => { setHour(+e.target.value); setScene(""); }} style={{ "--v": `${((hour - 6) / 18) * 100}%` } as React.CSSProperties} className="dar-range dar-sun" />
      <p>{T("Move it and watch the sun follow.", "حرّكها وشوف الشمس بتمشي معاك.")}</p>
    </LiquidGlass>
  );

  return (
    <div ref={root} className="dar immersive-page" data-mood={mood}>
      <div className="dar-bg" data-on={mood === "day"} data-m="day" /><div className="dar-bg" data-on={mood === "dusk"} data-m="dusk" /><div className="dar-bg" data-on={mood === "night"} data-m="night" />
      <section className="dar-hero">
        <Link href={`/${locale}/lab`} className="dar-back"><Back size={16} />DevSmartX</Link>
        <Link href={`/${ar ? "en" : "ar"}/lab/dar`} hrefLang={ar ? "en" : "ar"} lang={ar ? "en" : "ar"} className="dar-lang">{ar ? "English" : "عربي"}</Link>
        <div className="dar-copy">
          <h1>{T("DAR", "دار")}</h1>
          <p className="dar-lead">{N(piece.title)}</p>
          <p>{T("Go on, touch it. Scroll inside the phone and the camera walks you through the house. Switch a light, slide the hour.", "جرّبه بإيدك. اسكرول جوه الموبايل والكاميرا تمشّيك جوه البيت. ولّع نور، وحرّك الساعة.")}</p>
          <div className="dar-cta">
            <a className="dar-btn" href={whatsappLink(N(piece.whatsapp))} target="_blank" rel="noopener noreferrer">{T("I want an app like this", "عايز تطبيق زي ده")}</a>
            <Link className="dar-link" href={`/${locale}/lab/awan`}>{T("See the AWAN website", "شوف موقع أوان")}</Link>
          </div>
        </div>

        <div ref={slot} className="dar-slot">
          <div className="dar-phone" style={{ width: PW + BEZEL * 2, height: PH + BEZEL * 2, transform: `translate(-50%, -50%) scale(${scale})` }}>
            <i className="dar-k dar-k1" /><i className="dar-k dar-k2" /><i className="dar-k dar-k3" /><i className="dar-k dar-k4" />
            <div className="dar-screen" data-door={screen === "door"} data-welcome={welcome !== null}>
              <canvas ref={canvas} className={ready ? "is-ready" : ""} role="img" aria-label={T("A modern villa with a pool", "فيلا مودرن ببيسين")} />
              <div className="dar-shade" />
              {!ready && <p className="dar-wait">{failed ? T("The house could not load on this device. The controls still work.", "صورة البيت ماحمّلتش على الجهاز ده، بس الأزرار شغّالة.") : T("Opening the house…", "بنفتح البيت…")}</p>}
              <div className="dar-status" dir="ltr"><span>{clock}</span><span className="dar-sig"><i /><i /><i /><i /><em /></span></div>
              <div className="dar-island" />

              <div ref={scroller} className="dar-scroll" onScroll={onScroll} onWheel={stopGlide} onTouchStart={stopGlide} data-lenis-prevent inert={welcome !== null || screen !== ""} tabIndex={0} aria-label={T("DAR app", "تطبيق دار")}>
                <section ref={(el) => { secs.current[0] = el; }} className="dar-sec">
                  <header className="dar-top"><button type="button" className="dar-bell" aria-label={T("Notifications", "الإشعارات")} onClick={() => setScreen("news")}><Bell size={20} /><i /></button><h2>{greeting}</h2><p>{lit ? T(`${lit} ${lit === 1 ? "light" : "lights"} on, ${temp}° inside`, `${lit === 1 ? "نور واحد شغّال" : lit === 2 ? "نورين شغّالين" : `${lit} أنوار شغّالة`}، وجوه \u2066${temp}°\u2069`) : T(`All lights off, ${temp}° inside`, `كل الأنوار مطفية، وجوه \u2066${temp}°\u2069`)}</p></header>
                  <div className="dar-gap">{next("living", "Walk inside", "ادخل البيت")}</div>
                  <div className="dar-scenes">{SCENES.map((s) => <button key={s.id} type="button" aria-pressed={scene === s.id} onClick={() => pick(s)}><s.icon size={17} />{N(s)}</button>)}</div>
                  <div className="dar-grid">{ZONES.map((z) => light(z.id, N(z), z.icon))}</div>
                  {sunCard}
                  <LiquidGlass className="dar-card dar-row"><div><span>{T("Indoor climate", "التكييف")}</span><p>{temp < 21 ? T("Cooling hard", "تبريد عالي") : temp < 25 ? T("Comfortable", "جو مريح") : T("Saving power", "توفير")}</p></div>{stepper(temp, setTemp, 17, 29, T("temperature", "الحرارة"))}</LiquidGlass>
                  <button type="button" className="dar-wide" onClick={() => setScreen("door")}><LiquidGlass className="dar-card dar-row"><div><span>{gate ? T("The gate is open", "البوابة مفتوحة") : T("Someone is at the gate", "في حد على البوابة")}</span><p>{gate ? T("It locks by itself in a moment", "هتقفل لوحدها كمان شوية") : T("Tap to see who it is", "دوس وشوف مين")}</p></div><span className="dar-ok">{gate ? <Check size={20} /> : <Fwd size={22} />}</span></LiquidGlass></button>
                </section>
                {pass("Into the living room", "داخلين الصالة")}
                <section ref={(el) => { secs.current[1] = el; }} className="dar-sec">
                  <header className="dar-top"><h2>{T("Living room", "الصالة")}</h2><p>{on.living ? T("Lights on", "النور شغّال") : T("Lights off", "النور مطفي")}</p></header>
                  <div className="dar-gap">{next("pool", "Walk out to the pool", "اطلع على البيسين")}</div>
                  <LiquidGlass className="dar-card dar-dial"><span>{T("Temperature", "الحرارة")}</span>{stepper(temp, setTemp, 17, 29, T("temperature", "الحرارة"))}</LiquidGlass>
                  <LiquidGlass className="dar-card">
                    <div className="dar-ch"><span>{T("Light warmth", "دفا الإضاءة")}</span><b>{warm}%</b></div>
                    <input type="range" dir="ltr" min={0} max={100} value={warm} aria-label={T("Light warmth", "دفا الإضاءة")} onChange={(e) => setWarm(+e.target.value)} className="dar-range dar-warm" />
                  </LiquidGlass>
                  <div className="dar-grid">{light("living", T("Ceiling", "السقف"), Lightbulb)}{light("garden", T("Garden", "الجنينة"), Sprout)}</div>
                  {sunCard}
                </section>
                {pass("Out to the pool", "طالعين على البيسين")}
                <section ref={(el) => { secs.current[2] = el; }} className="dar-sec">
                  <header className="dar-top"><h2>{T("Pool", "البيسين")}</h2><p>{T(`${pool}° and clean`, `\u2066${pool}°\u2069 ونضيف`)}</p></header>
                  <div className="dar-gap dar-gap-pool">{next("energy", "Fly up to the roof", "اطلع فوق السطح")}</div>
                  <LiquidGlass className="dar-card dar-dial"><span>{T("Water", "المية")}</span>{stepper(pool, setPool, 22, 34, T("water temperature", "حرارة المية"))}</LiquidGlass>
                  <div className="dar-grid">{light("pool", T("Pool light", "نور البيسين"), Waves)}{light("garden", T("Garden", "الجنينة"), Sprout)}</div>
                  {sunCard}
                </section>
                {pass("Up to the roof", "طالعين فوق السطح")}
                <section ref={(el) => { secs.current[3] = el; }} className="dar-sec">
                  <header className="dar-top"><h2>{T("Energy", "الطاقة")}</h2><p>{T("15 kWh today", "15 كيلووات النهارده")}</p></header>
                  <div className="dar-gap" />
                  <LiquidGlass className="dar-card">
                    <div className="dar-ch"><span>{T("This week", "الأسبوع ده")}</span><b>{WEEK.reduce((a, b) => a + b)} {T("kWh", "ك.و.س")}</b></div>
                    <div className="dar-bars" role="img" aria-label={T("Daily use this week, highest on Thursday at 22 kWh", "استهلاك كل يوم، وأعلى يوم الخميس 22 كيلووات")}>{WEEK.map((v, i) => <span key={i}><i style={{ height: `calc((100% - 26px) * ${v / 22})` }} data-max={v === 22} /><em>{(ar ? ["س", "ح", "ن", "ث", "ر", "خ", "ج"] : ["Sa", "Su", "Mo", "Tu", "We", "Th", "Fr"])[i]}</em></span>)}</div>
                  </LiquidGlass>
                  <LiquidGlass className="dar-card dar-row"><div><span>{T("Solar roof", "طاقة شمسية")}</span><p>{hour > 7 && hour < 18 ? T("Charging the battery", "بتشحن البطارية") : T("Running on battery", "شغّالين على البطارية")}</p></div><b className="dar-big">{hour > 7 && hour < 18 ? "4.2" : "0.0"}</b></LiquidGlass>
                  {sunCard}
                </section>
              </div>

              <LiquidGlass as="nav" className="dar-tabs" radius={34} rim={26} bend={90} aria-label={T("App sections", "أقسام التطبيق")}>
                {TABS.map((t) => <button key={t.id} type="button" aria-pressed={tab === t.id} onClick={() => { setScreen(""); go(t.id); }}><t.icon size={21} /><span>{N(t)}</span></button>)}
              </LiquidGlass>

              {screen === "door" && <div className="dar-over dar-door" role="dialog" aria-label={T("Gate camera", "كاميرا البوابة")}>
                <div className="dar-live"><i />{T("Live, front gate", "مباشر، البوابة")}</div>
                <h3>{gate ? T("Gate opened", "البوابة اتفتحت") : T("Delivery driver", "مندوب التوصيل")}</h3>
                <p>{gate ? T("You can close your phone now.", "تقدر تقفل الموبايل دلوقتي.") : T("Waiting at the gate", "مستني على البوابة")}</p>
                <div className="dar-call">
                  <button type="button" aria-pressed={muted} onClick={() => setMuted(!muted)}><b>{muted ? <MicOff size={24} /> : <Mic size={24} />}</b>{muted ? T("Muted", "مكتوم") : T("Talk", "اتكلم")}</button>
                  <button type="button" className="is-open" disabled={gate} onClick={openGate}><b>{gate ? <Check size={30} /> : <DoorOpen size={30} />}</b>{T("Open the gate", "افتح البوابة")}</button>
                  <button type="button" className="is-end" onClick={() => setScreen("")}><b><PhoneOff size={24} /></b>{T("Decline", "ارفض")}</button>
                </div>
              </div>}

              {screen === "news" && <div className="dar-over dar-news" role="dialog" aria-label={T("Notifications", "الإشعارات")}>
                <header><h3>{T("Notifications", "الإشعارات")}</h3><button type="button" aria-label={T("Close", "اقفل")} onClick={() => setScreen("")}><X size={20} /></button></header>
                {NEWS.map((n) => { const row = <LiquidGlass className="dar-card dar-note"><span className="dar-ic"><n.icon size={20} /></span><div><span>{N(n)}</span><p>{T(n.ten, n.tar)}</p></div></LiquidGlass>; return n.door ? <button key={n.en} type="button" className="dar-wide" onClick={() => setScreen("door")}>{row}</button> : <div key={n.en}>{row}</div>; })}
              </div>}

              {welcome !== null && <div className="dar-over dar-welcome" data-unlocking={unlocking}>
                {!unlocking && welcome < WELCOME.length - 1 && <button type="button" className="dar-skip" onClick={enter}>{T("Skip", "تخطّي")}</button>}
                {unlocking ? <div className="dar-face" role="status"><ScanFace size={74} strokeWidth={1.4} /><span>{T("Welcome home", "نوّرت بيتك")}</span></div> : <div key={welcome} className="dar-page">
                  <h3>{(ar ? WELCOME[welcome].ar : WELCOME[welcome].en).map((l) => <span key={l}>{l}</span>)}</h3>
                  <p>{T(WELCOME[welcome].pen, WELCOME[welcome].par)}</p>
                  <div className="dar-dots" aria-hidden="true">{WELCOME.map((w, i) => <i key={w.pen} data-on={i === welcome} />)}</div>
                  <button type="button" className="dar-go" onClick={() => (welcome < WELCOME.length - 1 ? setWelcome(welcome + 1) : enter())}>{welcome < WELCOME.length - 1 ? T("Next", "التالي") : T("Open my house", "افتح بيتي")}</button>
                </div>}
              </div>}
              <div className="dar-homebar" />
            </div>
          </div>
        </div>
      </section>

      <section className="dar-more">
        <h2>{T("What would your client tap first?", "عميلك هيدوس على إيه الأول؟")}</h2>
        <p>{T("DAR is a concept we designed and built at DevSmartX. The same approach works for a compound, a clinic, a restaurant or a store: an app people enjoy opening, on iPhone and Android, in Arabic and English.",
          "DAR فكرة صممناها وبرمجناها في DevSmartX. ونفس الأسلوب ينفع لكومباوند أو عيادة أو مطعم أو متجر: تطبيق الناس تحب تفتحه، على آيفون وأندرويد، بالعربي والإنجليزي.")}</p>
        <a className="dar-btn" href={whatsappLink(N(piece.whatsapp))} target="_blank" rel="noopener noreferrer">{T("Tell us your app idea", "قولنا فكرة تطبيقك")}</a>
      </section>
    </div>
  );
}
