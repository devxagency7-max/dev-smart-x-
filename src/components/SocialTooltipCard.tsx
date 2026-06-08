"use client";

import Image from "next/image";
import styles from "./SocialTooltipCard.module.css";

interface SocialTooltipCardProps {
  href: string;
  name: string;
  username: string;
  followers: string;
  avatarLetter: string;
  label: string;
  icon: React.ReactNode;
  gradientClass?: string;
  accentColor?: string;
}

export default function SocialTooltipCard({
  href,
  name,
  username,
  followers,
  label,
  icon,
  gradientClass = "bg-gradient-to-br from-[#f09433] via-[#dc2743] to-[#bc1888]",
  accentColor = "#e6683c",
}: SocialTooltipCardProps) {
  return (
    <div
      className={`relative inline-block ${styles.container}`}
      style={{ ["--accent" as any]: accentColor }}
    >
      {/* Hover preview card */}
      <div className={`absolute z-20 w-56 rounded-2xl border border-white/8 bg-[#2a2b2f] p-3 shadow-[5px_5px_15px_rgba(0,0,0,0.35),-5px_-5px_15px_rgba(255,255,255,0.04)] ${styles.tooltip}`}>
        <div className="flex items-center gap-2.5">
          <div
            className="w-11 h-11 shrink-0 rounded-xl border bg-white flex items-center justify-center overflow-hidden"
            style={{ borderColor: `${accentColor}99` }}
          >
            <Image src="/logo-circle.png" alt={name} width={44} height={44} className="object-cover" />
          </div>
          <div className="flex flex-col gap-0">
            <span className="font-syne font-bold text-sm" style={{ color: accentColor }}>{name}</span>
            <span className="font-dm-sans text-xs text-white/60">@{username}</span>
          </div>
        </div>
        <div className="mt-2 pt-2 border-t border-white/8 font-dm-sans text-xs text-white/50">
          {followers}
        </div>
      </div>

      {/* Icon trigger */}
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={`relative block no-underline ${styles.icon}`}
        style={{ color: accentColor }}
      >
        <div className={`relative ${styles.layer}`}>
          <span className={styles.layerSpan} style={{ borderColor: accentColor }} />
          <span className={styles.layerSpan} style={{ borderColor: accentColor }} />
          <span className={styles.layerSpan} style={{ borderColor: accentColor }} />
          <span className={styles.layerSpan} style={{ borderColor: accentColor }} />
          <span className={`absolute inset-0 rounded-2xl flex items-center justify-center text-white ${gradientClass}`}>
            {icon}
          </span>
        </div>
        <span className={`absolute left-1/2 font-dm-sans text-sm font-medium whitespace-nowrap ${styles.label}`} style={{ color: accentColor }}>
          {label}
        </span>
      </a>
    </div>
  );
}
