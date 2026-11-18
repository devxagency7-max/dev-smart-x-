"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";

// ─────────────────────────────────────────────────────────────────────────────
//  Hero showcase — a dashboard with a phone standing in front of it.
//
//  Says "this is the kind of system we hand you" to a technical and a
//  non-technical visitor alike, which the previous deploy-log terminal only
//  managed for the former.
//
//  Everything is DOM + CSS: no canvas, no WebGL, no charting library. The
//  counters run once on view; the chart and the row feed are CSS keyframes.
//
//  NOTE: the figures below are illustrative placeholders. Swap this whole
//  component for a real product screenshot once one is available — that is the
//  point it stops being an illustration and starts being proof.
// ─────────────────────────────────────────────────────────────────────────────

const BARS = [38, 52, 44, 67, 58, 79, 71, 88, 96];

function useCountUp(target: number, run: boolean, duration = 1400) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      setN(Math.round((1 - Math.pow(1 - t, 3)) * target));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, target, duration]);
  return n;
}

// `active` lets a caller own the trigger. Inside the scroll film the panel sits
// in the viewport from first paint while its scene is still struck, so the
// built-in observer would burn the count-up long before anyone scrolls to it.
export default function HeroShowcase({ active }: { active?: boolean } = {}) {
  const locale = useLocale();
  const isRtl = locale === "ar";
  const ref = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(false);

  useEffect(() => {
    if (active !== undefined) {
      if (active) setRun(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRun(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => e.isIntersecting && setRun(true),
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [active]);

  const orders = useCountUp(1240, run);
  const done = useCountUp(86, run);
  const users = useCountUp(32, run);

  const t = {
    panel: isRtl ? "لوحة التحكم" : "Operations",
    orders: isRtl ? "طلب" : "Orders",
    done: isRtl ? "إنجاز" : "Completed",
    users: isRtl ? "مستخدم" : "Active users",
    revenue: isRtl ? "الإيرادات" : "Revenue",
    live: isRtl ? "مباشر" : "Live",
    rows: isRtl
      ? ["تم تأكيد الطلب #4821", "شحنة خرجت من المخزن", "فاتورة جديدة صدرت"]
      : ["Order #4821 confirmed", "Shipment left warehouse", "Invoice issued"],
    app: isRtl ? "تطبيق الميدان" : "Field App",
    tasks: isRtl ? "مهمة اليوم" : "Tasks today",
  };

  return (
    <div ref={ref} dir={isRtl ? "rtl" : "ltr"} className="hero-showcase">
      {/* Desktop dashboard */}
      <div className="hs-dash glass-panel">
        <div className="hs-dash-bar">
          <span className="hs-dot" />
          <span className="hs-dot" />
          <span className="hs-dot" />
          <span className="hs-dash-title">{t.panel}</span>
          <span className="hs-live">
            <span className="hs-live-dot" />
            {t.live}
          </span>
        </div>

        <div className="hs-dash-body">
          <div className="hs-kpis">
            <div className="hs-kpi">
              <span className="hs-kpi-num">{orders.toLocaleString(isRtl ? "ar-EG" : "en-US")}</span>
              <span className="hs-kpi-label">{t.orders}</span>
            </div>
            <div className="hs-kpi">
              <span className="hs-kpi-num">{done}%</span>
              <span className="hs-kpi-label">{t.done}</span>
            </div>
            <div className="hs-kpi">
              <span className="hs-kpi-num">{users}</span>
              <span className="hs-kpi-label">{t.users}</span>
            </div>
          </div>

          <div className="hs-chart-head">{t.revenue}</div>
          {/* Kept LTR in both locales. Mirroring the bars puts the tallest
              one first for a right-to-left reader, so a revenue chart that
              climbs would read as one that falls. */}
          <div className="hs-chart" dir="ltr" aria-hidden="true">
            {BARS.map((h, i) => (
              <span
                key={i}
                className="hs-bar"
                style={{
                  ["--bar-h" as string]: `${h}%`,
                  ["--bar-delay" as string]: `${i * 0.08}s`,
                }}
              />
            ))}
          </div>

          <div className="hs-feed">
            {t.rows.map((r, i) => (
              <div key={i} className="hs-row" style={{ ["--row-delay" as string]: `${1 + i * 0.45}s` }}>
                <span className="hs-row-tick">✓</span>
                <span className="hs-row-text">{r}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Phone standing in front */}
      <div className="hs-phone">
        <div className="hs-phone-notch" />
        <div className="hs-phone-screen">
          <span className="hs-phone-label">{t.app}</span>
          <span className="hs-phone-num">18</span>
          <span className="hs-phone-sub">{t.tasks}</span>

          <div className="hs-phone-list">
            <span className="hs-phone-item" />
            <span className="hs-phone-item" />
            <span className="hs-phone-item" />
          </div>

          <div className="hs-phone-ring">
            <svg viewBox="0 0 36 36" aria-hidden="true">
              <circle className="hs-ring-track" cx="18" cy="18" r="15.9" />
              <circle className="hs-ring-fill" cx="18" cy="18" r="15.9" />
            </svg>
            <span className="hs-ring-pct">{done}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
