"use client";

import React, { useState, useEffect, useRef } from "react";
import { useLocale } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, Mail, X, Share2, Send } from "lucide-react";
import { useRealtimeDoc } from "@/lib/useRealtimeCollection";

interface FloatingSocialDockProps {
  settings: any;
}

// ── SVG Icons ──────────────────────────────────────────────────────────────
const WhatsAppIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.513 2.262 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.5-5.724-1.45L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436.002 9.858-4.42 9.86-9.864.001-2.636-1.02-5.11-2.875-6.97C16.59 1.91 14.121.884 11.5.887c-5.44.001-9.859 4.418-9.861 9.865-.001 1.937.5 3.823 1.453 5.419L2.07 22.064l6.012-1.577zm11.238-6.196c-.3-.15-1.77-.875-2.04-.976-.27-.1-.47-.15-.67.15-.2.3-.77.976-.94 1.176-.17.2-.35.225-.65.075-3.04-1.36-4.74-2.735-5.79-4.545-.28-.475.28-.44.8-.1.46.3.1.25.1.4.075.3-.15.425-.3.225-.15-.2-1.2-2.89-1.35-3.25-.15-.35-.3-.3-.45-.31-.15-.01-.32-.01-.49-.01-.17 0-.45.06-.68.31-.23.25-.87.85-.87 2.075s.89 2.4 1 2.55c.11.15 1.77 2.7 4.29 3.79 2.52 1.09 2.52.73 2.97.69.45-.04 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.08-.13-.28-.2-.58-.35z"/>
  </svg>
);

const TelegramIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 .02c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.24-.213-.054-.33-.373-.112l-6.87 4.326-2.96-.924c-.643-.204-.657-.643.136-.953l11.57-4.46c.536-.196 1.006.128.832.953z"/>
  </svg>
);

const TikTokIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.34 6.34 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.78a4.85 4.85 0 0 1-1.01-.09z"/>
  </svg>
);

const FacebookIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
  </svg>
);

const InstagramIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
  </svg>
);

const LinkedinIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
  </svg>
);

// ── WhatsApp Chat Popup ────────────────────────────────────────────────────
function WhatsAppChatPopup({
  whatsapp,
  onClose,
  isRtl,
}: {
  whatsapp: string;
  onClose: () => void;
  isRtl: boolean;
}) {
  const waUrl = `https://wa.me/${whatsapp}?text=${encodeURIComponent(
    isRtl
      ? "مرحباً فريق DevSmartX، أنا مهتم بالتعاون معكم."
      : "Hello DevSmartX team, I am interested in starting a project."
  )}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 16, scale: 0.95 }}
      transition={{ duration: 0.25, ease: [0.19, 1, 0.22, 1] }}
      className="absolute bottom-20 left-0 w-[320px] rounded-2xl overflow-hidden shadow-2xl"
      style={{ boxShadow: "0 20px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.06)" }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3.5" style={{ background: "#075E54" }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center">
            <WhatsAppIcon className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-white font-semibold text-sm leading-tight">WhatsApp</p>
            <p className="text-white/60 text-[11px]">DevSmartX Support</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="w-8 h-8 rounded-full flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Chat body */}
      <div
        className="px-4 py-5 flex flex-col gap-3"
        style={{
          background: "#ECE5DD",
          backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0' fill='none'/%3E%3C/svg%3E\")",
        }}
      >
        {/* Message bubble 1 */}
        <div className="flex justify-start">
          <div className="bg-white rounded-tl-sm rounded-tr-2xl rounded-br-2xl rounded-bl-2xl px-4 py-2.5 max-w-[85%] shadow-sm">
            <p className="text-[#303030] text-sm leading-relaxed">
              {isRtl ? "مرحباً 👋، أهلاً بك في DevX" : "Hello 👋, welcome to DevX"}
            </p>
            <p className="text-[#8696A0] text-[10px] text-right mt-1">10:00 AM</p>
          </div>
        </div>

        {/* Message bubble 2 */}
        <div className="flex justify-start">
          <div className="bg-white rounded-tl-sm rounded-tr-2xl rounded-br-2xl rounded-bl-2xl px-4 py-2.5 max-w-[85%] shadow-sm">
            <p className="text-[#303030] text-sm leading-relaxed">
              {isRtl ? "كيف يمكننا مساعدتك؟" : "Can we help you?"}
            </p>
            <p className="text-[#8696A0] text-[10px] text-right mt-1">10:01 AM</p>
          </div>
        </div>
      </div>

      {/* Send button */}
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-2 px-5 py-4 text-white font-semibold text-sm transition-all hover:brightness-105 active:scale-[0.98]"
        style={{ background: "#25D366" }}
      >
        <Send className="w-4 h-4" />
        <span>{isRtl ? "إرسال رسالة" : "Send Messages"}</span>
      </a>
    </motion.div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────
export default function FloatingSocialDock({ settings: initialSettings }: FloatingSocialDockProps) {
  const settings = useRealtimeDoc("settings", "global", initialSettings);
  const locale = useLocale();
  const isRtl = locale === "ar";
  const [isOpen, setIsOpen] = useState(false);
  const [showWaPopup, setShowWaPopup] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const waRef = useRef<HTMLDivElement>(null);

  // Close popup when clicking outside
  useEffect(() => {
    if (!showWaPopup) return;
    const handle = (e: MouseEvent) => {
      if (waRef.current && !waRef.current.contains(e.target as Node)) {
        setShowWaPopup(false);
      }
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [showWaPopup]);

  const socialLinks = [
    {
      name: "Telegram",
      icon: TelegramIcon,
      href: settings.socials?.telegram || "https://t.me/+201107130093",
      color: "bg-[#0088cc] text-white",
      glow: "rgba(0, 136, 204, 0.4)",
      brand: "#29A9EA",
    },
    {
      name: "LinkedIn",
      icon: LinkedinIcon,
      href: settings.socials?.linkedin || "https://linkedin.com/company/devsmartx",
      color: "bg-[#0077b5] text-white",
      glow: "rgba(0, 119, 181, 0.4)",
      brand: "#0A85D9",
    },
    {
      name: "Instagram",
      icon: InstagramIcon,
      href: settings.socials?.instagram || "https://www.instagram.com/dev_smart_x/",
      color: "bg-gradient-to-br from-[#833ab4] via-[#fd1d1d] to-[#fcb045] text-white",
      glow: "rgba(225, 48, 108, 0.4)",
      brand: "#E1306C",
      brandGradient: "linear-gradient(135deg, #f09433, #dc2743, #bc1888)",
    },
    {
      name: "TikTok",
      icon: TikTokIcon,
      href: settings.socials?.tiktok || "https://www.tiktok.com/@dev.x98",
      color: "bg-[#010101] text-white border border-white/10",
      glow: "rgba(255, 255, 255, 0.2)",
      brand: "#25F4EE",
    },
    {
      name: "Facebook",
      icon: FacebookIcon,
      href: settings.socials?.facebook || "https://www.facebook.com/profile.php?id=61583095754836",
      color: "bg-[#1877f2] text-white",
      glow: "rgba(24, 119, 242, 0.4)",
      brand: "#1877F2",
    },
    {
      name: isRtl ? "بريد إلكتروني" : "Email",
      icon: Mail,
      href: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(settings.email)}`,
      color: "bg-[#5FA8FF] text-brand-navy",
      glow: "rgba(95, 168, 255, 0.5)",
      brand: "#5FA8FF",
    },
  ];

  return (
    <>
      {/* ── Bottom-left: Phone + WhatsApp chat bubble ───────────────── */}
      <div ref={waRef} className="fixed z-50 bottom-4 sm:bottom-6 left-4 sm:left-6 flex flex-col gap-2.5 items-start">
        <AnimatePresence>
          {showWaPopup && (
            <WhatsAppChatPopup
              whatsapp={settings.whatsapp || "201107130093"}
              onClose={() => setShowWaPopup(false)}
              isRtl={isRtl}
            />
          )}
        </AnimatePresence>

        {/* Phone button — above WhatsApp */}
        <a
          href={`tel:${settings.phone || "+201107130093"}`}
          className="relative flex items-center justify-center gap-2 h-11 w-11 sm:h-12 sm:w-auto sm:justify-start sm:pl-3 sm:pr-4 rounded-full text-white font-semibold text-sm transition-all duration-300 hover:scale-105 active:scale-95"
          style={{
            background: "#2F6FE4",
            boxShadow: "0 4px 20px rgba(47,111,228,0.45)",
          }}
          aria-label="Call us"
        >
          <span className="flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white/20 shrink-0">
            <Phone className="w-4 h-4" />
          </span>
          <span className="hidden sm:block">{isRtl ? "اتصل بنا" : "Call Us"}</span>
        </a>

        {/* WhatsApp floating button */}
        <button
          onClick={() => setShowWaPopup(v => !v)}
          className="relative flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full text-white transition-all duration-300 hover:scale-110 active:scale-95 focus:outline-none"
          style={{
            background: "#25D366",
            boxShadow: "0 4px 24px rgba(37,211,102,0.45)",
          }}
          aria-label="WhatsApp"
        >
          {showWaPopup ? (
            <X className="w-6 h-6" />
          ) : (
            <WhatsAppIcon className="w-6 h-6 sm:w-7 sm:h-7" />
          )}
          {!showWaPopup && (
            <span
              className="absolute inset-0 rounded-full border-2 border-[#25D366] animate-ping opacity-30 pointer-events-none"
              style={{ animationDuration: "2.5s" }}
            />
          )}
        </button>
      </div>

      {/* ── Desktop Fixed Dock — premium futuristic glass dock ───────── */}
      <div
        className={`fixed z-40 top-1/2 -translate-y-1/2 hidden md:flex ${
          isRtl ? "left-6" : "right-6"
        }`}
      >
        <div className="relative flex flex-col gap-3 p-2.5 rounded-3xl bg-[#15171c]/90 border border-white/5 shadow-[0_20px_60px_rgba(0,0,0,0.5)]" style={{ backdropFilter: "blur(14px)" }}>
          {socialLinks.map((link, idx) => {
            const Icon = link.icon;
            const isHovered = hoveredIdx === idx;
            return (
              <motion.a
                key={idx}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                initial={{ opacity: 0, x: isRtl ? -18 : 18 }}
                animate={{ opacity: 1, x: 0, scale: isHovered ? 1.12 : 1 }}
                transition={{
                  opacity: { duration: 0.5, delay: idx * 0.06 },
                  x: { duration: 0.5, delay: idx * 0.06 },
                  scale: { duration: 0.25, ease: [0.34, 1.56, 0.64, 1] },
                }}
                className="relative flex items-center justify-center w-12 h-12 rounded-2xl"
                style={{
                  background: isHovered ? link.brandGradient || link.brand : "#1f2229",
                  boxShadow: isHovered ? `0 8px 24px ${link.glow}` : "none",
                  transition: "background 0.3s ease, box-shadow 0.3s ease",
                }}
              >
                <Icon
                  className="w-5 h-5"
                  style={{ color: isHovered ? "#fff" : "rgba(255,255,255,0.55)" }}
                />
              </motion.a>
            );
          })}
        </div>
      </div>

      <style>{`
        .social-dock-float { animation: social-dock-float 9s ease-in-out infinite; }
        @keyframes social-dock-float {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(6px); }
        }
        .social-dock-guide { animation: social-dock-guide-pulse 3.4s ease-in-out infinite; }
        @keyframes social-dock-guide-pulse {
          0%, 100% { opacity: 0.35; }
          50%      { opacity: 0.85; }
        }
      `}</style>

      {/* ── Mobile FAB ──────────────────────────────────────────────── */}
      <div className={`fixed z-40 bottom-6 md:hidden ${isRtl ? "left-24" : "right-6"}`}>
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.9 }}
              className="flex flex-col gap-3 mb-4 items-center"
            >
              {socialLinks.map((link, idx) => {
                const Icon = link.icon;
                return (
                  <motion.a
                    key={idx}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    transition={{ delay: idx * 0.04 }}
                    className={`flex items-center justify-center w-11 h-11 rounded-xl shadow-lg border border-white/10 ${link.color || "bg-brand-navy text-white"}`}
                    onClick={() => setIsOpen(false)}
                  >
                    <Icon className="w-5 h-5" />
                  </motion.a>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-14 h-14 rounded-full bg-brand-blue-electric text-white flex items-center justify-center shadow-[0_0_20px_rgba(47, 111, 228,0.4)] border border-brand-blue-glow/30 focus:outline-none active:scale-95 transition-all"
        >
          {isOpen ? <X className="w-6 h-6" /> : <Share2 className="w-6 h-6" />}
        </button>
      </div>
    </>
  );
}
