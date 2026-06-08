"use client";

import React from "react";

// A quiet, single corner signature — DevX logo at very low opacity with a soft
// blue glow and an extremely slow float. A hidden premium mark, not a backdrop.
export default function BrandSignature() {
  return (
    <div className="pointer-events-none fixed top-20 end-6 -z-10 select-none" aria-hidden>
      <img
        src="/logo-transparent.png"
        alt=""
        className="brand-signature-img"
        draggable={false}
      />
      <style>{`
        .brand-signature-img {
          width: 120px;
          height: auto;
          opacity: 0.06;
          filter: drop-shadow(0 0 22px rgba(95,168,255,0.35)) blur(0.3px);
          animation: brand-signature-float 26s ease-in-out infinite;
        }
        @keyframes brand-signature-float {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50%      { transform: translateY(10px) rotate(1.5deg); }
        }
      `}</style>
    </div>
  );
}
