import React from "react";

interface DevXLogoProps {
  className?: string;
  iconOnly?: boolean;
  pulse?: boolean;
  wordmark?: boolean;
  wordmarkClassName?: string;
}

export default function DevXLogo({ className = "h-8", iconOnly = false, wordmark = false, wordmarkClassName = "text-xl" }: DevXLogoProps) {
  return (
    <span className="group relative inline-flex items-center gap-3">
      <span className="relative inline-flex items-center">
        <span
          className="pointer-events-none absolute inset-0 -z-10 rounded-full opacity-0 scale-90 blur-xl transition-all duration-500 ease-out group-hover:opacity-60 group-hover:scale-125"
          style={{ background: "radial-gradient(circle, var(--color-brand-blue-glow) 0%, transparent 70%)" }}
          aria-hidden
        />
        <img
          src="/logo-transparent.png"
          alt="DevSmartX"
          className={`${className} w-auto object-contain transition-all duration-500 ease-out group-hover:drop-shadow-[0_0_18px_rgba(95,168,255,0.55)]`}
          draggable={false}
        />
      </span>
      {wordmark && !iconOnly && (
        <span className={`font-syne font-bold tracking-wide leading-none whitespace-nowrap ${wordmarkClassName}`}>
          <span
            style={{
              color: "var(--color-brand-blue-glow)",
              textShadow: "0 0 16px rgba(95,168,255,0.45)",
            }}
          >
            Dev SmartX
          </span>
        </span>
      )}
    </span>
  );
}
