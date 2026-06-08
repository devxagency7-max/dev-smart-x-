"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { motion } from "framer-motion";
import { Download, Eye, Globe, Landmark, Compass, Award, FileText } from "lucide-react";

interface ProfileSectionProps {
  settings: any;
}

export default function ProfileSection({ settings }: ProfileSectionProps) {
  const t = useTranslations("Profile");
  const locale = useLocale();
  const isRtl = locale === "ar";
  const [downloading, setDownloading] = useState(false);

  const PROFILE_PDF_URL: string = settings.companyProfilePdfUrl || "";
  const hasProfilePdf = Boolean(PROFILE_PDF_URL);

  const handleDownload = () => {
    if (!hasProfilePdf) return;
    setDownloading(true);
    setTimeout(() => {
      setDownloading(false);
      const a = document.createElement("a");
      a.href = PROFILE_PDF_URL;
      a.download = "DevSmartX-Company-Profile.pdf";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }, 800);
  };

  const handleShowProfile = () => {
    if (!hasProfilePdf) return;
    window.open(PROFILE_PDF_URL, "_blank", "noopener,noreferrer");
  };

  const facts = [
    { label: t("foundedLabel"), value: t("foundedValue"), icon: Landmark, color: "text-brand-cyan", bg: "bg-brand-cyan/5", border: "border-brand-cyan/15" },
    { label: t("sizeLabel"), value: t("sizeValue"), icon: Compass, color: "text-brand-blue", bg: "bg-brand-blue/5", border: "border-brand-blue/15" },
    { label: t("specsLabel"), value: t("specsValue"), icon: Award, color: "text-brand-cyan", bg: "bg-brand-cyan/5", border: "border-brand-cyan/15" },
    { label: isRtl ? "النطاق العالمي" : "Global Reach", value: isRtl ? "مصر، الخليج، وأوروبا" : "Egypt, GCC & Europe", icon: Globe, color: "text-brand-blue", bg: "bg-brand-blue/5", border: "border-brand-blue/15", pulse: true }
  ];

  // Container variants for staggered entrance
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: "spring" as const, stiffness: 100, damping: 15 },
    },
  };

  return (
    <section id="profile" className="relative py-28 px-6 overflow-hidden border-t border-white/5">
      {/* Background gradients & decorative lines */}
      <div className="absolute bottom-0 right-0 w-[450px] h-[450px] ambient-light-blue -z-10 opacity-15 pointer-events-none"></div>
      <div className="absolute top-12 left-12 w-[300px] h-[300px] ambient-light-cyan -z-10 opacity-10 pointer-events-none"></div>
      
      {/* Decorative vertical lines */}
      <div className="absolute top-0 bottom-0 left-[8%] w-[1px] bg-gradient-to-b from-transparent via-white/5 to-transparent hidden md:block"></div>
      <div className="absolute top-0 bottom-0 right-[8%] w-[1px] bg-gradient-to-b from-transparent via-white/5 to-transparent hidden md:block"></div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-16 items-center relative z-10">
        
        {/* Info Column */}
        <motion.div 
          className="lg:col-span-7 flex flex-col items-start gap-6 text-start"
          initial={{ opacity: 0, x: isRtl ? 50 : -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <span className="text-base md:text-lg font-bold font-syne uppercase tracking-[0.25em] text-brand-cyan">
            {t("subtitle")}
          </span>
          <h2 className="text-4xl md:text-6xl font-extrabold font-syne text-white uppercase tracking-tight">
            {t("title")}
          </h2>
          <div className="w-20 h-[2px] bg-gradient-to-r from-brand-cyan via-brand-blue to-transparent" />
          
          <p className="text-white/60 text-base md:text-lg leading-relaxed font-dm-sans max-w-2xl">
            {t("desc")}
          </p>

          {hasProfilePdf && (
            <div className="flex flex-wrap items-center gap-4 mt-4">
              <div className="relative group">
                {/* Pulsing button glow border */}
                <div className="absolute -inset-0.5 bg-gradient-to-r from-brand-cyan to-brand-blue rounded-full blur opacity-35 group-hover:opacity-75 transition duration-500"></div>

                <button
                  onClick={handleDownload}
                  disabled={downloading}
                  className="relative px-8 py-4 rounded-full font-bold text-sm bg-brand-navy border border-brand-cyan/35 text-white hover:text-brand-cyan transition-all duration-300 flex items-center gap-2.5 cursor-pointer"
                >
                  <Download className={`w-4 h-4 text-brand-cyan ${downloading ? "animate-bounce" : "group-hover:translate-y-0.5 transition-transform"}`} />
                  <span>{downloading ? t("downloading") : t("downloadBtn")}</span>
                </button>
              </div>

              <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-brand-blue to-brand-cyan rounded-full blur opacity-20 group-hover:opacity-50 transition duration-500"></div>

                <button
                  onClick={handleShowProfile}
                  className="relative px-8 py-4 rounded-full font-bold text-sm bg-transparent border border-white/15 text-white/80 hover:text-brand-cyan hover:border-brand-cyan/35 transition-all duration-300 flex items-center gap-2.5 cursor-pointer"
                >
                  <Eye className="w-4 h-4 text-brand-cyan group-hover:scale-110 transition-transform" />
                  <span>{isRtl ? "عرض الملف التعريفي" : "Show Company Profile"}</span>
                </button>
              </div>
            </div>
          )}
        </motion.div>

        {/* Info Grid Column */}
        <motion.div 
          className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-6 w-full"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {facts.map((fact, i) => {
            const Icon = fact.icon;
            return (
              <motion.div 
                key={i} 
                variants={cardVariants}
                whileHover={{ y: -6, scale: 1.02 }}
                className="glass-panel p-6 rounded-2xl flex flex-col gap-4 border border-white/5 hover:border-brand-cyan/20 hover:shadow-[0_0_20px_rgba(0,212,255,0.08)] transition-all duration-300 relative group"
              >
                {/* Tech card header grid pattern overlay */}
                <div className="absolute inset-0 bg-scan-lines opacity-[0.02] pointer-events-none rounded-2xl" />

                <div className={`p-3 rounded-xl ${fact.bg} border ${fact.border} ${fact.color} w-fit relative`}>
                  <Icon className="w-5 h-5" />
                  {fact.pulse && (
                    <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-green-500"></span>
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="font-syne font-bold text-xs text-white/40 uppercase tracking-wider">
                    {fact.label}
                  </span>
                  <span className="font-dm-sans text-sm text-white/85 font-medium leading-relaxed">
                    {fact.value}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
