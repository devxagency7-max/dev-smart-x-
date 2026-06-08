"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useLocale } from "next-intl";
import { motion } from "framer-motion";
import { getClients, getTestimonials } from "@/lib/data-service";
import { useRealtimeCollection } from "@/lib/useRealtimeCollection";
import { Star, Globe, Users, Trophy, MapPin } from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.19, 1, 0.22, 1] as const } },
};
const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const INDUSTRIES = [
  { icon: "🏥", en: "Healthcare", ar: "الرعاية الصحية" },
  { icon: "🎓", en: "Education", ar: "التعليم" },
  { icon: "💰", en: "Finance", ar: "المالية" },
  { icon: "🛒", en: "E-Commerce", ar: "التجارة الإلكترونية" },
  { icon: "🏭", en: "Manufacturing", ar: "التصنيع" },
  { icon: "👥", en: "HR & Recruiting", ar: "الموارد البشرية" },
  { icon: "⚖️", en: "Legal", ar: "القانونية" },
  { icon: "🚚", en: "Logistics", ar: "اللوجستيات" },
  { icon: "🏪", en: "Retail", ar: "التجزئة" },
  { icon: "🏛️", en: "Government", ar: "الحكومة" },
];

export default function ClientsPage() {
  const locale = useLocale();
  const isRtl = locale === "ar";
  const [initialClients, setInitialClients] = useState<any[]>([]);
  const [initialTestimonials, setInitialTestimonials] = useState<any[]>([]);

  useEffect(() => {
    getClients().then(setInitialClients);
    getTestimonials().then(setInitialTestimonials);
  }, []);

  const clients = useRealtimeCollection("clients", initialClients);
  const testimonials = useRealtimeCollection("testimonials", initialTestimonials);

  const stats = [
    { icon: Users, value: "50+", label: isRtl ? "عميل راضٍ" : "Happy Clients" },
    { icon: Globe, value: "10+", label: isRtl ? "قطاع نخدمه" : "Industries Served" },
    { icon: Trophy, value: "99%", label: isRtl ? "رضا العملاء" : "Satisfaction Rate" },
    { icon: MapPin, value: "5+", label: isRtl ? "دول" : "Countries" },
  ];

  return (
    <main className="min-h-screen bg-transparent pt-28 pb-24 px-6 overflow-x-hidden">
      <div className="fixed inset-0 pointer-events-none -z-10">
        <div className="absolute top-1/3 left-1/4 w-[600px] h-[600px] rounded-full bg-brand-blue-electric/7 blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full bg-brand-cyan/5 blur-[100px]" />
      </div>

      <div className="max-w-7xl mx-auto flex flex-col gap-24">

        {/* Header */}
        <motion.div
          className="text-center flex flex-col items-center gap-5"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <span className="text-xs font-bold font-syne uppercase tracking-[0.25em] text-brand-cyan">
            {isRtl ? "عملاؤنا" : "Our Clients"}
          </span>
          <h1 className="text-4xl md:text-6xl font-bold font-syne text-white uppercase tracking-tight">
            {isRtl ? "شركاء النجاح" : "Partners in Success"}
          </h1>
          <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
          <p className="text-white/50 text-lg max-w-2xl leading-relaxed font-dm-sans">
            {isRtl
              ? "نفخر بثقة عملائنا من مختلف القطاعات والدول."
              : "Trusted by businesses across industries and borders to deliver AI-powered transformation."}
          </p>
        </motion.div>

        {/* Stats row */}
        <motion.div
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {stats.map((s) => (
            <motion.div
              key={s.label}
              variants={fadeUp}
              className="glass-panel rounded-2xl p-8 flex flex-col items-center gap-3 text-center"
            >
              <s.icon className="w-6 h-6 text-brand-cyan" />
              <span className="font-syne font-bold text-4xl text-white">{s.value}</span>
              <span className="font-dm-sans text-sm text-white/45 uppercase tracking-wider">{s.label}</span>
            </motion.div>
          ))}
        </motion.div>

        {/* Client Logos */}
        {clients.length > 0 && (
          <div className="flex flex-col gap-10">
            <motion.div
              className="text-center flex flex-col items-center gap-4"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-xs font-bold font-syne uppercase tracking-[0.25em] text-brand-cyan">
                {isRtl ? "يثقون بنا" : "Trusted By"}
              </span>
              <h2 className="text-3xl md:text-4xl font-bold font-syne text-white uppercase">
                {isRtl ? "عملاؤنا" : "Our Clients"}
              </h2>
              <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
            </motion.div>

            <motion.div
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4"
              variants={stagger}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {clients.map((client) => (
                <motion.div
                  key={client.id}
                  variants={fadeUp}
                  className="group glass-panel rounded-xl p-6 flex flex-col items-center justify-center gap-3 hover:border-brand-cyan/25 transition-all duration-300"
                  whileHover={{ y: -3 }}
                >
                  {client.logo ? (
                    <Image
                      src={client.logo}
                      alt={client.name}
                      width={120}
                      height={40}
                      className="h-10 w-auto object-contain grayscale opacity-50 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-400"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-brand-cyan/10 border border-brand-cyan/20 flex items-center justify-center text-brand-cyan font-syne font-bold text-xl">
                      {client.name?.[0]}
                    </div>
                  )}
                  <span className="text-white/50 group-hover:text-white/80 text-xs font-syne font-bold text-center transition-colors">
                    {client.name}
                  </span>
                </motion.div>
              ))}
            </motion.div>
          </div>
        )}

        {/* Testimonials */}
        {testimonials.filter((t: any) => t.approved !== false).length > 0 && (
          <div className="flex flex-col gap-10">
            <motion.div
              className="text-center flex flex-col items-center gap-4"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-xs font-bold font-syne uppercase tracking-[0.25em] text-brand-cyan">
                {isRtl ? "آراء العملاء" : "Testimonials"}
              </span>
              <h2 className="text-3xl md:text-4xl font-bold font-syne text-white uppercase">
                {isRtl ? "ماذا يقول عملاؤنا" : "What Our Clients Say"}
              </h2>
              <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
            </motion.div>

            <motion.div
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
              variants={stagger}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {testimonials.filter((t: any) => t.approved !== false).map((t) => (
                <motion.div
                  key={t.id}
                  variants={fadeUp}
                  className="glass-panel rounded-2xl p-8 flex flex-col gap-5"
                >
                  {/* Stars */}
                  <div className="flex gap-1">
                    {Array.from({ length: t.rating || 5 }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-brand-cyan text-brand-cyan" />
                    ))}
                  </div>

                  {/* Quote */}
                  <p className="text-white/65 text-base leading-relaxed font-dm-sans italic">
                    &ldquo;{isRtl ? t.text_ar : t.text_en}&rdquo;
                  </p>

                  {/* Author */}
                  <div className="flex items-center gap-3 pt-3 border-t border-white/5">
                    {t.photo ? (
                      <Image src={t.photo} alt={t.author} width={40} height={40} className="w-10 h-10 rounded-full object-cover border border-brand-cyan/20" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-brand-cyan/10 border border-brand-cyan/20 flex items-center justify-center text-brand-cyan font-bold">
                        {t.author?.[0]}
                      </div>
                    )}
                    <div>
                      <div className="font-syne font-bold text-sm text-white">{t.author}</div>
                      <div className="text-white/40 text-xs font-dm-sans">{t.company}</div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        )}

        {/* Industries */}
        <div className="flex flex-col gap-10">
          <motion.div
            className="text-center flex flex-col items-center gap-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-xs font-bold font-syne uppercase tracking-[0.25em] text-brand-cyan">
              {isRtl ? "تخصصاتنا" : "Expertise"}
            </span>
            <h2 className="text-3xl md:text-4xl font-bold font-syne text-white uppercase">
              {isRtl ? "القطاعات التي نخدمها" : "Industries We Serve"}
            </h2>
            <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
          </motion.div>

          <motion.div
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4"
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {INDUSTRIES.map((ind) => (
              <motion.div
                key={ind.en}
                variants={fadeUp}
                className="group glass-panel rounded-xl p-5 flex flex-col items-center gap-2 hover:border-brand-cyan/25 transition-all duration-300 cursor-default text-center"
                whileHover={{ y: -3 }}
              >
                <span className="text-2xl">{ind.icon}</span>
                <span className="font-syne font-bold text-sm text-white/65 group-hover:text-white transition-colors">
                  {isRtl ? ind.ar : ind.en}
                </span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </main>
  );
}
