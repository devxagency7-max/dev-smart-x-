"use client";

import dynamic from "next/dynamic";

const DynamicAICore = dynamic(() => import("./AICore3DFiber"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center relative">
      {/* Cinematic glowing CSS loading placeholder */}
      <div className="w-32 h-32 rounded-full border border-dashed border-brand-cyan/20 animate-spin-slow flex items-center justify-center">
        <div className="w-20 h-20 rounded-full border border-dotted border-brand-blue/30 animate-pulse flex items-center justify-center">
          <div className="w-6 h-6 rounded-full bg-brand-cyan shadow-[0_0_25px_#00d4ff] opacity-50"></div>
        </div>
      </div>
    </div>
  ),
});

export default function AICoreWrapper({ scrollProgress = 0 }: { scrollProgress?: number }) {
  return <DynamicAICore scrollProgress={scrollProgress} />;
}
