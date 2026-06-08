import React from "react";
import DevXLogo from "@/components/DevXLogo";

export default function Loading() {
  return (
    <div className="fixed inset-0 z-50 bg-[#030508] flex flex-col items-center justify-center overflow-hidden">
      {/* Scanline effect */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(47, 111, 228,0.04),rgba(0,0,0,0),rgba(95, 168, 255,0.04))] bg-[size:100%_4px,3px_100%] pointer-events-none opacity-30" />
      
      {/* Background ambient glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] rounded-full bg-brand-blue-glow/10 blur-[80px] pointer-events-none animate-pulse" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-brand-navy/30 blur-[120px] pointer-events-none" />

      {/* Cybernetic Container */}
      <div className="relative flex flex-col items-center max-w-sm w-full px-6 text-center">
        {/* Futuristic Corner Accents */}
        <div className="absolute -top-4 -left-4 w-4 h-4 border-t-2 border-l-2 border-brand-blue-electric/40" />
        <div className="absolute -top-4 -right-4 w-4 h-4 border-t-2 border-r-2 border-brand-blue-electric/40" />
        <div className="absolute -bottom-4 -left-4 w-4 h-4 border-b-2 border-l-2 border-brand-blue-electric/40" />
        <div className="absolute -bottom-4 -right-4 w-4 h-4 border-b-2 border-r-2 border-brand-blue-electric/40" />

        {/* Central Logo Core */}
        <div className="relative mb-6 w-full flex justify-center">
          <DevXLogo className="h-28 w-auto" pulse={true} />
        </div>

        {/* Glowing Subtext */}
        <p className="mt-2 text-[10px] tracking-[0.3em] text-brand-blue-glow uppercase animate-pulse">
          Initializing DevX Neural Network
        </p>

        {/* Cyber progress bar */}
        <div className="w-full h-[2px] bg-brand-navy mt-6 rounded-full overflow-hidden relative">
          <div 
            className="absolute top-0 bottom-0 left-0 bg-brand-blue-electric w-[65%] rounded-full animate-[shimmer_1.5s_infinite_linear] origin-left" 
            style={{
              backgroundImage: 'linear-gradient(90deg, #123E7A 0%, #5FA8FF 50%, #123E7A 100%)',
              backgroundSize: '200% 100%'
            }}
          />
        </div>

        {/* Status messages console */}
        <div className="mt-4 text-[9px] font-mono text-brand-blue-electric/60 flex flex-col gap-1 items-center">
          <span>CONNECTING TO DEVX CORE NODE...</span>
          <span className="text-white/20">[STATUS: ESTABLISHED] SECURE FLOW ACTIVE</span>
        </div>
      </div>
    </div>
  );
}
