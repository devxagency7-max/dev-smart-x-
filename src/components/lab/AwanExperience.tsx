"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useLocale } from "next-intl";
import { ShoppingBag, X, ArrowLeft, ArrowRight } from "lucide-react";
import { getLenis } from "@/components/ScrollSmoother";
import { labPiece } from "@/content/lab";
import { whatsappLink } from "@/content/site";
import { onIntroDone } from "@/lib/intro";
import { createAwan, FILM, type Awan, type Variant } from "./awan-player";
import "./awan.css";

type B = { en: string; ar: string };
const WATCHES: { id: Variant; c: string; price: number; name: B; strap: B }[] = [
  { id: "gold", c: "linear-gradient(135deg,#ffe6cf,#cf9468 50%,#234a38 51%)", price: 48000, name: { en: "Rose gold", ar: "دهب وردي" }, strap: { en: "Bottle-green leather", ar: "جلد أخضر غامق" } },
  { id: "steel", c: "linear-gradient(135deg,#fff,#a9b0b9 50%,#1d2c52 51%)", price: 31000, name: { en: "Steel", ar: "ستيل" }, strap: { en: "Navy leather", ar: "جلد كحلي" } },
  { id: "black", c: "linear-gradient(135deg,#55565a,#1c1c1f 50%,#0b0b0c 51%)", price: 36000, name: { en: "Black", ar: "أسود" }, strap: { en: "Black leather", ar: "جلد أسود" } },
];
const VIEWS: { deg: number; name: B }[] = [
  { deg: 0, name: { en: "Front", ar: "قدام" } },
  { deg: 75, name: { en: "Side", ar: "الجنب" } },
  { deg: 180, name: { en: "Back", ar: "الضهر" } },
];
const CLOSE: { img: string; title: B; text: B }[] = [
  { img: "heart", title: { en: "The heart, one turn at a time", ar: "القلب، لفّة ورا لفّة" }, text: { en: "Hairspring, balance, ruby pallets. All modelled, down to the slot in each screw.", ar: "زنبرك الشعرة والميزان وسنون الياقوت. كله متصمّم، لحد الشق اللي في كل مسمار." } },
  { img: "strap", title: { en: "Leather you can almost smell", ar: "جلد تكاد تشم ريحته" }, text: { en: "Every stitch is its own thread, pulled into the hide.", ar: "كل غرزة خيط لوحده، مشدود جوه الجلد." } },
  { img: "barrel", title: { en: "Light does the selling", ar: "الضوء هو اللي بيبيع" }, text: { en: "Brushed, polished and grained metal, each catching the light its own way.", ar: "معدن مصقول ومتمشّط ومحبّب، وكل واحد بياخد الضوء بطريقته." } },
];

const clamp = (x: number) => Math.min(1, Math.max(0, x));
/** 0 → 1 → 0 window with soft edges. */
const windowed = (p: number, a: number, b: number, c: number, d: number) => Math.min(clamp((p - a) / (b - a)), clamp((d - p) / (d - c)));
/** Share of the track the film takes; the rest holds on the product. */
const FILM_END = 0.84;

export default function AwanExperience() {
  const locale = useLocale();
  const ar = locale === "ar";
  const L = (b: B) => (ar ? b.ar : b.en);
  const piece = labPiece("awan");

  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const api = useRef<Awan | null>(null);
  const [ready, setReady] = useState(false);
  const [variant, setVariant] = useState<Variant>("gold");
  const [view, setView] = useState(0);
  const [bag, setBag] = useState(false);
  const [checkout, setCheckout] = useState(false);
  const [count, setCount] = useState(0);
  const watch = WATCHES.find((w) => w.id === variant)!;

  useEffect(() => {
    const el = canvas.current!, tr = track.current!, st = stage.current!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const shape = window.matchMedia("(max-aspect-ratio: 85/100)");
    let raf = 0, last = 0, visible = true, shown = -1;

    const progress = () => {
      const r = tr.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, r.height - window.innerHeight));
      api.current?.seek(clamp(p / FILM_END) * (FILM - 1), clamp((p - FILM_END) / 0.11));
    };
    // The words and the background follow the frame on screen, not the scrollbar.
    let landed = -1;
    const dress = (f: number) => {
      const a = api.current?.arrived ?? 0;
      if (a !== landed) {
        landed = a;
        // the letters part as the watch comes through them, with a little overshoot
        const u = clamp((a - 0.3) / 0.5), o = 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2;
        st.style.setProperty("--part", o.toFixed(4));
        st.dataset.behind = a < 0.42 ? "1" : "0";
        st.style.setProperty("--land", String(clamp((a - 0.85) / 0.15)));
      }
      if (Math.abs(f - shown) < 0.05) return;
      shown = f;
      const s = st.style;
      s.setProperty("--title", String(1 - clamp((f - 14) / 26)));
      s.setProperty("--ui", String(1 - clamp((f - 6) / 12)));
      s.setProperty("--a", String(windowed(f, 72, 84, 104, 114)));
      s.setProperty("--b", String(windowed(f, 128, 138, 152, 160)));
      s.setProperty("--c", String(windowed(f, 176, 184, 196, 204)));
      s.setProperty("--day", String(clamp((f - 200) / 22)));
      s.setProperty("--shop", String(clamp((f - 228) / 12)));
      st.dataset.phase = f > 234 ? "shop" : f < 12 ? "hero" : "film";
      st.dataset.day = f > 211 ? "1" : "0";
    };
    let open = false;
    const size = () => { const r = st.getBoundingClientRect(); st.style.setProperty("--s", `${Math.max(r.width / 1920, r.height / 1080)}px`); api.current?.resize(r.width, r.height); progress(); };
    const build = () => {
      const first = !api.current;
      api.current?.dispose();
      api.current = createAwan(el, { tall: shape.matches, rtl: document.documentElement.dir === "rtl", still, intro: first && window.scrollY < 40, onReady: () => setReady(true) });
      if (open) api.current.raise();
      size();
    };
    build();
    const unveil = onIntroDone(() => { open = true; api.current?.raise(); });
    shape.addEventListener("change", build);
    const ro = new ResizeObserver(size);
    ro.observe(st);
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.1, (t - last) / 1000 || 0.016);
      last = t;
      if (visible) { progress(); api.current?.render(t / 1000, dt); dress(api.current?.frame ?? 0); }
    };
    raf = requestAnimationFrame(tick);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(st);
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || still) return;
      const x = (e.clientX / window.innerWidth) * 2 - 1, y = (e.clientY / window.innerHeight) * 2 - 1;
      api.current?.look(x, y); st.style.setProperty("--mx", x.toFixed(3));
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      cancelAnimationFrame(raf); unveil(); ro.disconnect(); io.disconnect();
      shape.removeEventListener("change", build);
      window.removeEventListener("pointermove", onMove);
      api.current?.dispose(); api.current = null;
    };
  }, []);

  useEffect(() => { api.current?.setVariant(variant); }, [variant]);

  // A dialog on screen holds the page still and closes on Escape.
  useEffect(() => {
    if (!bag && !checkout) return;
    getLenis()?.stop();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setBag(false); setCheckout(false); } };
    window.addEventListener("keydown", key);
    return () => { getLenis()?.start(); window.removeEventListener("keydown", key); };
  }, [bag, checkout]);

  const grab = useRef<number | null>(null);
  const onDown = (e: React.PointerEvent) => {
    if (stage.current?.dataset.phase !== "shop") return;
    grab.current = e.clientX;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onDrag = (e: React.PointerEvent) => {
    if (grab.current === null) return;
    api.current?.drag((e.clientX - grab.current) * (e.pointerType === "mouse" ? 0.45 : 0.8));
    grab.current = e.clientX;
    setView(-1);
  };
  const onUp = () => { if (grab.current !== null) api.current?.release(); grab.current = null; };

  const go = useCallback((target: number | HTMLElement, duration = 2.4) => {
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(target, { duration });
    else window.scrollTo({ top: typeof target === "number" ? target : target.offsetTop, behavior: "smooth" });
  }, []);
  const toShop = useCallback((duration = 7) => {
    const tr = track.current!;
    go(tr.offsetTop + (tr.offsetHeight - window.innerHeight) * 0.97, duration);
  }, [go]);

  const money = (n: number) => `$${n.toLocaleString("en-US")}`;
  const shot = (v: Variant) => `/lab/awan/turn-${v}/004.avif`;
  const Back = ar ? ArrowRight : ArrowLeft;
  const wa = whatsappLink(L(piece.whatsapp));

  return (
    <div className="aw immersive-page">
      <div ref={track} className="aw-track">
        <div ref={stage} className="aw-stage" data-phase="hero" data-day="0" data-behind="1">
          <div className="aw-night" /><div className="aw-day" />
          <h1 className="aw-title" aria-label={ar ? "أوان" : "Awan"}>{(ar ? ["أو", "ان"] : ["AW", "AN"]).map((x) => <span key={x} aria-hidden="true">{x}</span>)}</h1>
          <canvas ref={canvas} className={`aw-canvas ${ready ? "is-ready" : ""}`} onPointerDown={onDown} onPointerMove={onDrag} onPointerUp={onUp} onPointerCancel={onUp} aria-label={ar ? "ساعة توربيون بتتفك وتتجمّع مع السكرول" : "A tourbillon watch that comes apart and back together as you scroll"} role="img" />
          {!ready && <div className="aw-load" aria-hidden="true"><i /></div>}

          <header className="aw-bar">
            <Link href={`/${locale}/lab`} className="aw-back"><Back size={16} /><span>DevSmartX</span></Link>
            <nav>
              <button type="button" onClick={() => toShop()}>{ar ? "الساعة" : "The watch"}</button>
              <button type="button" onClick={() => go(document.getElementById("aw-collection")!)}>{ar ? "المجموعة" : "Collection"}</button>
              <button type="button" onClick={() => go(document.getElementById("aw-made")!)}>{ar ? "اعمل زيه" : "Get one like it"}</button>
            </nav>
            <div className="aw-end">
              <Link href={`/${ar ? "en" : "ar"}/lab/awan`} hrefLang={ar ? "en" : "ar"} lang={ar ? "en" : "ar"}>{ar ? "English" : "عربي"}</Link>
              <button type="button" onClick={() => setBag(true)}><ShoppingBag size={17} /><span>{ar ? "الشنطة" : "Bag"} ({count})</span></button>
            </div>
          </header>

          <div className="aw-hero-ui">
            <p className="aw-tag">{ar ? "توربيون بيدق قدامك. انزل وفكّه بإيدك." : "A tourbillon, beating. Scroll to take it apart."}</p>
            <button type="button" className="aw-btn" onClick={() => toShop()}>{ar ? "شغّل الفيلم" : "Play the film"}</button>
          </div>

          <div className="aw-line aw-line-a"><h2>{ar ? "كل اللي جوه الوقت" : "Everything inside a minute"}</h2><p>{ar ? "علبة، زمبلك، تروس، قلب. متعلّقين في الهوا لحد ما تحرّك صباعك." : "Case, spring, gears, heart. Hanging in the air until you move."}</p></div>
          <div className="aw-line aw-line-b"><h2>{ar ? "القلب بيركب الأول" : "The heart goes in first"}</h2></div>
          <div className="aw-line aw-line-c"><h2>{ar ? "وكل قطعة عارفة مكانها" : "Every piece knows its place"}</h2></div>

          <section className="aw-shop" aria-label={ar ? "تفاصيل الساعة" : "Watch details"}>
            <h2>{ar ? "أوان" : "Awan"}</h2>
            <p className="aw-sub">{ar ? "توربيون بهيكل مكشوف، تعبئة يدوي" : "Open-worked tourbillon, hand-wound"}</p>
            <p className="aw-price">{money(watch.price)}</p>
            <div className="aw-row"><span>{L(watch.name)}</span><b>{L(watch.strap)}</b>
              <div className="aw-metals" role="group" aria-label={ar ? "اللون" : "Finish"}>{WATCHES.map((w) => <button key={w.id} type="button" aria-pressed={variant === w.id} aria-label={`${L(w.name)}, ${L(w.strap)}`} style={{ background: w.c }} onClick={() => setVariant(w.id)} />)}</div>
            </div>
            <button type="button" className="aw-btn aw-btn-dark" onClick={() => { setCount(1); setBag(true); }}>{ar ? "ضيفها للشنطة" : "Add to bag"}</button>
          </section>
          <div className="aw-views">
            <span>{ar ? "اسحب ولفّها" : "Drag to turn"}</span>
            {VIEWS.map((v, i) => <button key={v.deg} type="button" aria-pressed={view === i} onClick={() => { setView(i); api.current?.face(v.deg); }}>{L(v.name)}</button>)}
          </div>
        </div>
      </div>

      <section className="aw-close" aria-label={ar ? "تفاصيل قريبة" : "Up close"}>
        {CLOSE.map((c) => (
          <figure key={c.img}>
            <Image src={`/lab/awan/close-${c.img}.webp`} alt={L(c.title)} fill sizes="100vw" quality={90} />
            <figcaption><h2>{L(c.title)}</h2><p>{L(c.text)}</p></figcaption>
          </figure>
        ))}
      </section>

      <section id="aw-collection" className="aw-collection">
        <h2>{ar ? "المجموعة" : "The collection"}</h2>
        <div className="aw-grid">
          {WATCHES.map((w) => (
            <button key={w.id} type="button" onClick={() => { setVariant(w.id); toShop(2.4); }}>
              <span className={`aw-card aw-card-${w.id}`}><Image src={shot(w.id)} alt={`AWAN, ${L(w.name)}`} fill sizes="(max-width: 760px) 100vw, 33vw" quality={90} /></span>
              <span className="aw-cap"><b>{L(w.name)}<small>{L(w.strap)}</small></b><em>{money(w.price)}</em></span>
            </button>
          ))}
        </div>
      </section>

      <section id="aw-made" className="aw-made">
        <h2>{ar ? "وقفت تتفرّج على ساعة مش موجودة" : "You just stopped for a watch that does not exist"}</h2>
        <p>{ar
          ? "أوان مش ماركة. دي فكرة صممناها وبرمجناها في DevSmartX، من أول ترس لآخر سطر كود. تخيّل بقى منتجك إنت، اللي موجود فعلاً وعايز يتباع، معروض كده."
          : "AWAN is not a brand. We designed and built it at DevSmartX, from the first gear to the last line of code. Now picture your own product, the one that is real and waiting to be sold, shown like this."}</p>
        <div>
          <a className="aw-btn" href={wa} target="_blank" rel="noopener noreferrer">{ar ? "قولنا بتبيع إيه" : "Tell us what you sell"}</a>
          <Link className="aw-link" href={`/${locale}/lab/dar`}>{ar ? "شوف تطبيق DAR" : "See the DAR app"}</Link>
        </div>
      </section>

      {bag && !checkout && (
        <div className="aw-veil" onClick={() => setBag(false)}>
          <div className="aw-modal" role="dialog" aria-modal="true" aria-label={ar ? "الشنطة" : "Bag"} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="aw-x" aria-label={ar ? "إغلاق" : "Close"} autoFocus onClick={() => setBag(false)}><X size={18} /></button>
            <h2>{ar ? "شنطتك" : "Your bag"}</h2>
            {count ? <>
              <p>{[ar ? "أوان" : "Awan", L(watch.name), L(watch.strap)].join(ar ? "، " : ", ")}</p>
              <p className="aw-price">{money(watch.price)}</p>
              <button type="button" className="aw-btn aw-btn-dark" onClick={() => { setBag(false); setCheckout(true); }}>{ar ? "كمّل الطلب" : "Checkout"}</button>
              <button type="button" className="aw-link" onClick={() => setCount(0)}>{ar ? "شيلها" : "Remove"}</button>
            </> : <>
              <p>{ar ? "لسه فاضية. اختار لون ساعتك وضيفها." : "Nothing here yet. Pick a finish and add your watch."}</p>
              <button type="button" className="aw-btn aw-btn-dark" onClick={() => { setBag(false); toShop(); }}>{ar ? "شوف الساعة" : "See the watch"}</button>
            </>}
          </div>
        </div>
      )}

      {checkout && (
        <div className="aw-checkout" role="dialog" aria-modal="true" aria-label={ar ? "إتمام الطلب" : "Checkout"} data-lenis-prevent>
          <div className={`aw-box aw-card-${variant}`}><Image src={shot(variant)} alt="" fill sizes="(max-width: 860px) 100vw, 60vw" quality={90} /></div>
          <div className="aw-order">
            <button type="button" className="aw-link" autoFocus onClick={() => setCheckout(false)}><Back size={15} /> {ar ? "رجوع" : "Back"}</button>
            <h2>{ar ? "إتمام الطلب" : "Checkout"}</h2>
            <div className="aw-item"><p><b>{ar ? "أوان" : "Awan"}</b><br />{L(watch.name)}<br />{L(watch.strap)}</p><span>{money(watch.price)}</span></div>
            <dl><div><dt>{ar ? "التوصيل" : "Delivery"}</dt><dd>{ar ? "مجاني" : "Free"}</dd></div><div><dt>{ar ? "الإجمالي" : "Total"}</dt><dd>{money(watch.price)}</dd></div></dl>
            <p className="aw-note">{ar ? "ده تصميم للعرض، فمفيش دفع هنا. بس إنت وصلت لحد صفحة الدفع، وده اللي هيعمله عميلك." : "This is a design concept, so there is nothing to pay. But you did make it all the way to checkout. So will your customers."}</p>
            <a className="aw-btn aw-btn-dark" href={wa} target="_blank" rel="noopener noreferrer">{ar ? "عايز زيه لمشروعي" : "I want this for my business"}</a>
          </div>
        </div>
      )}
    </div>
  );
}
