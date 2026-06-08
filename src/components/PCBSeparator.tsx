import React from "react";

interface PCBSeparatorProps {
  className?: string;
  glow?: boolean;
}

export default function PCBSeparator({ className = "", glow = true }: PCBSeparatorProps) {
  return (
    <div className={`w-full max-w-7xl mx-auto px-6 relative flex items-center justify-center my-6 select-none pointer-events-none ${className}`}>
      {/* Symmetrical PCB SVG Divider */}
      <svg 
        className="w-full h-12 text-[#123E7A]/60" 
        viewBox="0 0 1200 48" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Left Side straight trace */}
        <line x1="0" y1="24" x2="450" y2="24" stroke="currentColor" strokeWidth="1.5" />
        
        {/* Left bend (45 degrees) */}
        <path d="M450 24 L466 40 L560 40 L576 24 L590 24" stroke="currentColor" strokeWidth="1.5" />
        
        {/* Left micro-node circles */}
        <circle cx="490" cy="40" r="3" fill="#2F6FE4" />
        <circle cx="530" cy="40" r="3" fill="#5FA8FF" />

        {/* Center Node / Hub */}
        <g className="center-node-group">
          {/* Inner solid glowing circle */}
          <circle 
            cx="600" 
            cy="24" 
            r="5" 
            fill="#5FA8FF" 
            className={glow ? "animate-[pulse_1.5s_infinite_ease-in-out]" : ""} 
          />
          {/* Middle border circle */}
          <circle cx="600" cy="24" r="9" stroke="#2F6FE4" strokeWidth="1.5" />
          {/* Outer dashed circular outline */}
          <circle cx="600" cy="24" r="14" stroke="white" strokeWidth="1" strokeDasharray="3 3" className="opacity-40" />
        </g>

        {/* Right bend (45 degrees) */}
        <path d="M610 24 L624 24 L640 40 L734 40 L750 24 M750 24 L1200 24" stroke="currentColor" strokeWidth="1.5" />
        
        {/* Right micro-node circles */}
        <circle cx="670" cy="40" r="3" fill="#5FA8FF" />
        <circle cx="710" cy="40" r="3" fill="#2F6FE4" />
      </svg>
      
      {/* Volumetric glow around the center node */}
      {glow && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-brand-blue-glow/20 blur-sm pointer-events-none" />
      )}
    </div>
  );
}
