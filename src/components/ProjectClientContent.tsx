"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ExternalLink, Calendar, ShieldCheck, Tag, Landmark, Terminal, Cpu, Database, Eye } from "lucide-react";

interface ProjectClientContentProps {
  project: any;
  isAr: boolean;
  locale: string;
}

export default function ProjectClientContent({ project, isAr, locale }: ProjectClientContentProps) {
  const [activeTab, setActiveTab] = useState<"system" | "metrics">("system");
  const title = isAr ? project.title_ar : project.title_en;
  const description = isAr ? project.description_ar : project.description_en;
  const impactList = isAr ? project.impact_ar : project.impact_en;

  // Stagger animation helpers
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.25, 0.1, 0.25, 1] as const } }
  };

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-10 relative z-10">
      
      {/* Back Link */}
      <motion.div
        initial={{ opacity: 0, x: isAr ? 20 : -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Link
          href={`/${locale}#projects`}
          className="flex items-center gap-2 text-white/50 hover:text-brand-cyan text-sm font-semibold transition-colors font-syne group w-fit"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1 rtl:group-hover:translate-x-1" />
          <span>{isAr ? "العودة إلى المعرض" : "Back to Universe"}</span>
        </Link>
      </motion.div>

      {/* Project Title Block */}
      <motion.div 
        className="flex flex-col gap-4"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
      >
        <div className="flex flex-wrap items-center gap-3">
          <span className="px-3.5 py-1 rounded-full border border-brand-cyan/25 bg-brand-cyan/5 text-brand-cyan text-xs font-semibold uppercase tracking-wider font-syne shadow-[0_0_15px_rgba(0,212,255,0.05)]">
            {project.category}
          </span>
          <span className="text-white/40 text-xs font-mono border border-white/5 px-2.5 py-1 rounded bg-white/[0.01]">{project.year}</span>
        </div>

        <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold font-syne text-white uppercase leading-tight tracking-tight mt-1">
          {title}
        </h1>
        <div className="w-24 h-[3px] bg-gradient-to-r from-brand-cyan to-brand-blue rounded" />
      </motion.div>

      {/* Meta Metrics Grid */}
      <motion.div 
        className="grid grid-cols-1 md:grid-cols-3 gap-6 border-y border-white/5 py-8 font-dm-sans"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants} className="flex items-center gap-4 glass-panel p-4 rounded-xl border border-white/5">
          <div className="p-3 bg-brand-cyan/5 border border-brand-cyan/15 rounded-xl text-brand-cyan shrink-0">
            <Landmark className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-white/40 uppercase font-syne font-bold tracking-wider">Client Partner</span>
            <span className="text-sm text-white/80 font-medium">{project.client}</span>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="flex items-center gap-4 glass-panel p-4 rounded-xl border border-white/5">
          <div className="p-3 bg-brand-blue/5 border border-brand-blue/15 rounded-xl text-brand-blue shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-white/40 uppercase font-syne font-bold tracking-wider">Deployment Year</span>
            <span className="text-sm text-white/80 font-medium">{project.year}</span>
          </div>
        </motion.div>

        {project.url ? (
          <motion.div variants={itemVariants}>
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 glass-panel p-4 rounded-xl border border-brand-cyan/15 hover:border-brand-cyan/35 bg-brand-cyan/[0.01] hover:shadow-[0_0_15px_rgba(0,212,255,0.05)] transition-all duration-300 group shrink-0"
            >
              <div className="p-3 bg-brand-cyan/5 border border-brand-cyan/20 rounded-xl text-brand-cyan group-hover:bg-brand-cyan/10 transition-colors">
                <ExternalLink className="w-5 h-5" />
              </div>
              <div className="flex flex-col text-start">
                <span className="text-[10px] text-white/40 uppercase font-syne font-bold tracking-wider">Platform Access</span>
                <span className="text-sm text-white/80 font-medium flex items-center gap-1 group-hover:text-brand-cyan transition-colors">
                  <span>{isAr ? "زيارة المنصة" : "Visit Platform"}</span>
                </span>
              </div>
            </a>
          </motion.div>
        ) : (
          <motion.div variants={itemVariants} className="flex items-center gap-4 glass-panel p-4 rounded-xl border border-white/5 opacity-55">
            <div className="p-3 bg-white/5 border border-white/10 rounded-xl text-white/40 shrink-0">
              <ExternalLink className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-white/30 uppercase font-syne font-bold tracking-wider">Platform Access</span>
              <span className="text-sm text-white/50 font-medium">{isAr ? "نظام داخلي مؤمن" : "Secure Internal System"}</span>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Cyber Mockup & Interactive Showcase Panel */}
      <motion.div 
        className="w-full glass-panel border border-white/5 rounded-3xl overflow-hidden shadow-2xl relative"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
      >
        <div className="absolute inset-0 bg-scan-lines opacity-[0.01] pointer-events-none" />

        {/* Top bar */}
        <div className="bg-white/[0.02] border-b border-white/5 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500/60" />
            <div className="w-3 h-3 rounded-full bg-amber-500/60" />
            <div className="w-3 h-3 rounded-full bg-green-500/60" />
            <span className="text-[10px] font-mono text-white/30 ml-2">SYSTEM_VIZ_CONSOLE_v1.0.3</span>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => setActiveTab("system")}
              className={`px-3 py-1 rounded text-[10px] font-mono transition-all ${activeTab === "system" ? "bg-brand-cyan/15 text-brand-cyan border border-brand-cyan/20" : "text-white/40 hover:text-white/80"}`}
            >
              [ SCHEMA_VIEW ]
            </button>
            <button 
              onClick={() => setActiveTab("metrics")}
              className={`px-3 py-1 rounded text-[10px] font-mono transition-all ${activeTab === "metrics" ? "bg-brand-cyan/15 text-brand-cyan border border-brand-cyan/20" : "text-white/40 hover:text-white/80"}`}
            >
              [ TELEMETRY ]
            </button>
          </div>
        </div>

        {/* Console Content */}
        <div className="p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center min-h-[380px]">
          {activeTab === "system" ? (
            <>
              {/* Interactive SVG blueprint schema */}
              <div className="lg:col-span-6 flex justify-center items-center relative w-full h-[280px]">
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-48 h-48 rounded-full border border-brand-cyan/10 animate-spin" style={{ animationDuration: "12s" }} />
                  <div className="w-36 h-36 rounded-full border border-dashed border-brand-blue/10 animate-spin" style={{ animationDuration: "8s" }} />
                </div>

                {/* SVG Blueprint */}
                <svg className="w-full h-full max-w-[320px] text-brand-cyan opacity-80" viewBox="0 0 200 200">
                  <circle cx="100" cy="100" r="50" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="3 3" />
                  <circle cx="100" cy="100" r="30" fill="none" stroke="currentColor" strokeWidth="1" />
                  
                  {/* Neural nodes */}
                  <g className="animate-pulse" style={{ animationDuration: "3s" }}>
                    <circle cx="100" cy="50" r="4" fill="currentColor" />
                    <line x1="100" y1="50" x2="100" y2="70" stroke="currentColor" strokeWidth="0.5" />
                    
                    <circle cx="50" cy="120" r="4" fill="currentColor" />
                    <line x1="50" y1="120" x2="74" y2="110" stroke="currentColor" strokeWidth="0.5" />
                    
                    <circle cx="150" cy="120" r="4" fill="currentColor" />
                    <line x1="150" y1="120" x2="126" y2="110" stroke="currentColor" strokeWidth="0.5" />
                  </g>

                  {/* Flow labels */}
                  <text x="100" y="40" fontSize="6" fontFamily="monospace" textAnchor="middle" fill="currentColor" opacity="0.6">INPUT_PIPELINE</text>
                  <text x="35" y="135" fontSize="6" fontFamily="monospace" textAnchor="middle" fill="currentColor" opacity="0.6">MODEL_WEIGHTS</text>
                  <text x="165" y="135" fontSize="6" fontFamily="monospace" textAnchor="middle" fill="currentColor" opacity="0.6">DEPLOY_DOCKER</text>
                  
                  <text x="100" y="103" fontSize="8" fontFamily="monospace" textAnchor="middle" fill="white" fontWeight="bold">DSX</text>
                </svg>

                {/* Cyber badge overlay */}
                <div className="absolute bottom-2 left-2 flex flex-col font-mono text-[9px] text-white/30 gap-0.5">
                  <span>SECURE_LINK: TRUE</span>
                  <span>SYSTEM_LOAD: 14.2%</span>
                </div>
              </div>

              {/* Text metadata of system */}
              <div className="lg:col-span-6 flex flex-col gap-4 font-mono text-xs text-white/50 text-start w-full">
                <div className="flex items-center gap-2 border-b border-white/5 pb-2 text-white">
                  <Terminal className="w-4 h-4 text-brand-cyan" />
                  <span className="font-syne font-bold uppercase tracking-wider">SYSTEM SUMMARY</span>
                </div>
                <div className="flex flex-col gap-3 font-dm-sans text-sm text-white/75 leading-relaxed">
                  <p>{description}</p>
                </div>
                <div className="flex flex-col gap-1.5 mt-2 border-t border-white/5 pt-3">
                  <div className="flex justify-between">
                    <span className="text-[10px] text-white/30 uppercase">Operational Status:</span>
                    <span className="text-green-400 font-bold">ONLINE</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[10px] text-white/30 uppercase">API Endpoints:</span>
                    <span className="text-brand-cyan font-bold">READY (TLS 1.3)</span>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="col-span-12 grid grid-cols-1 md:grid-cols-3 gap-6 w-full text-start">
              {/* Telemetry view */}
              <div className="glass-panel p-6 rounded-2xl flex flex-col gap-3 border border-white/5">
                <Cpu className="w-6 h-6 text-brand-cyan" />
                <span className="text-[10px] font-mono text-white/30 uppercase">Cognitive Load</span>
                <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-brand-cyan w-[78%] animate-pulse" />
                </div>
                <div className="flex justify-between font-mono text-[10px]">
                  <span>78% Utilized</span>
                  <span>Limits: 1.2Ghz</span>
                </div>
              </div>

              <div className="glass-panel p-6 rounded-2xl flex flex-col gap-3 border border-white/5">
                <Database className="w-6 h-6 text-brand-blue" />
                <span className="text-[10px] font-mono text-white/30 uppercase">Data Throughput</span>
                <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-brand-blue w-[92%] animate-pulse" />
                </div>
                <div className="flex justify-between font-mono text-[10px]">
                  <span>9.2 TB/sec</span>
                  <span>Error Rate: 0%</span>
                </div>
              </div>

              <div className="glass-panel p-6 rounded-2xl flex flex-col gap-3 border border-white/5">
                <Eye className="w-6 h-6 text-brand-cyan" />
                <span className="text-[10px] font-mono text-white/30 uppercase">System Latency</span>
                <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-brand-cyan w-[24%] animate-pulse" />
                </div>
                <div className="flex justify-between font-mono text-[10px]">
                  <span>24 ms Avg</span>
                  <span>Cairo Region</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Main Details and Tech split */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
        {/* Left Side: Business Impact */}
        <motion.div 
          className="md:col-span-8 flex flex-col gap-6"
          initial={{ opacity: 0, x: isAr ? 30 : -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          {impactList && impactList.length > 0 && (
            <div className="glass-panel p-8 rounded-3xl flex flex-col gap-6 border border-white/5 shadow-xl relative overflow-hidden">
              {/* Ambient blur inside card */}
              <div className="absolute top-0 right-0 w-32 h-32 ambient-light-cyan opacity-5 -z-10" />

              <h3 className="font-syne font-bold text-xl text-white uppercase tracking-wider flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-brand-cyan" />
                <span>{isAr ? "الأثر التشغيلي والمقاييس" : "Business Impact Metrics"}</span>
              </h3>
              
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-dm-sans text-sm text-white/75 text-start">
                {impactList.map((metric: string, idx: number) => (
                  <motion.li 
                    key={idx} 
                    className="flex items-center gap-3 bg-white/[0.01] border border-white/5 p-4 rounded-xl hover:border-brand-cyan/20 hover:bg-white/[0.02] transition-colors"
                    whileHover={{ scale: 1.01 }}
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-brand-cyan shrink-0 shadow-[0_0_8px_rgba(0,212,255,0.4)]"></span>
                    <span>{metric}</span>
                  </motion.li>
                ))}
              </ul>
            </div>
          )}
        </motion.div>

        {/* Right Side: Technologies */}
        <motion.div 
          className="md:col-span-4 flex flex-col gap-6 w-full"
          initial={{ opacity: 0, x: isAr ? -30 : 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <div className="glass-panel p-6 rounded-2xl flex flex-col gap-4 border border-white/5 w-full text-start">
            <h4 className="font-syne font-bold text-xs text-white uppercase tracking-wider flex items-center gap-2">
              <Tag className="w-3.5 h-3.5 text-brand-cyan" />
              <span>Tech Stack</span>
            </h4>
            <div className="flex flex-wrap gap-2">
              {project.technologies?.map((tech: string, i: number) => (
                <motion.span 
                  key={i} 
                  whileHover={{ scale: 1.05, color: "#00d4ff", borderColor: "rgba(0,212,255,0.25)" }}
                  className="px-3 py-1.5 rounded bg-white/5 border border-white/5 text-white/60 text-xs font-mono transition-all duration-300"
                >
                  {tech}
                </motion.span>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

    </div>
  );
}
