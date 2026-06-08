"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";

// Dynamically import the heavy Three.js component — no SSR
const AICore3DFiber = dynamic(() => import("./AICore3DFiber"), {
  ssr: false,
  loading: () => null,
});

// Global ambient AI Core — fixed behind all pages
// Positioned right-center, subtle opacity, reacts to scroll
export default function GlobalAICore() {
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(total > 0 ? Math.min(window.scrollY / total, 1) : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className="fixed pointer-events-none"
      style={{
        zIndex: 1,
        right: "-8vw",
        top: "50%",
        transform: "translateY(-50%)",
        width: "min(70vw, 700px)",
        height: "min(70vw, 700px)",
        opacity: 0.22,
        // Slow vertical drift as user scrolls
        marginTop: `${scrollProgress * -120}px`,
        transition: "margin-top 0.6s cubic-bezier(0.19,1,0.22,1)",
      }}
      aria-hidden="true"
    >
      <AICore3DFiber scrollProgress={scrollProgress} />
    </div>
  );
}
