"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion } from "framer-motion";
import { createLead, SubmissionError } from "@/lib/data-service";
import { Mail, Phone, MapPin, Send, MessageCircle } from "lucide-react";

const contactSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  company: z.string().min(1, "Please enter your company name"),
  service: z.string().min(1, "Please select a service"),
  message: z.string().min(10, "Message must be at least 10 characters")
});

type ContactFormData = z.infer<typeof contactSchema>;

interface ContactSectionProps {
  settings: any;
}

export default function ContactSection({ settings }: ContactSectionProps) {
  const t = useTranslations("Contact");
  const locale = useLocale();
  const isRtl = locale === "ar";
  const [isSending, setIsSending] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      company: "",
      service: "",
      message: ""
    }
  });

  const onSubmit = async (data: ContactFormData) => {
    setIsSending(true);
    setFeedback(null);

    try {
      await createLead(data);
      setFeedback({ type: "success", text: t("success") });
      reset();
    } catch (error) {
      // The API explains refusals (validation, rate limit) — show that rather
      // than a generic failure the visitor cannot act on.
      const detail = error instanceof SubmissionError ? error.message : "";
      setFeedback({ type: "error", text: detail || t("error") });
    } finally {
      setIsSending(false);
    }
  };

  const servicesList = [
    { key: "AI Agents", label: locale === "ar" ? "وكلاء الذكاء الاصطناعي" : "AI Agents & Assistants" },
    { key: "Computer Vision", label: locale === "ar" ? "الرؤية الحاسوبية" : "Computer Vision Systems" },
    { key: "Machine Learning", label: locale === "ar" ? "التعلم الآلي" : "Predictive Machine Learning" },
    { key: "NLP", label: locale === "ar" ? "معالجة اللغة الطبيعية" : "Natural Language (NLP)" },
    { key: "Automation", label: locale === "ar" ? "أتمتة الأنظمة" : "AI Automation Pipelines" },
    { key: "Enterprise Systems", label: locale === "ar" ? "الأنظمة المؤسسية" : "Enterprise Cloud Platforms" }
  ];

  // Animation variants
  const formItemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
  };

  const infoPanelVariants = {
    hidden: { opacity: 0, x: isRtl ? -30 : 30 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.6 } }
  };

  return (
    <section id="contact" className="relative py-28 px-6 overflow-hidden border-t border-white/5">
      {/* Background gradients */}
      <div className="absolute top-1/2 left-0 w-[450px] h-[450px] ambient-light-cyan -z-10 opacity-15 pointer-events-none"></div>
      <div className="absolute bottom-12 right-12 w-[300px] h-[300px] ambient-light-blue -z-10 opacity-10 pointer-events-none"></div>

      <div className="max-w-7xl mx-auto flex flex-col gap-20">
        
        {/* Section Header */}
        <motion.div 
          className="text-center max-w-3xl mx-auto flex flex-col items-center gap-4"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <span className="text-base md:text-lg font-bold font-syne uppercase tracking-[0.25em] text-brand-cyan">
            {isRtl ? "تواصل معنا" : "Get In Touch"}
          </span>
          <h2 className="section-title">
            {t("title")}
          </h2>
          <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
          <p className="text-white/55 text-lg leading-relaxed font-dm-sans">
            {t("subtitle")}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Form */}
          <motion.div 
            className="lg:col-span-7 w-full"
            initial={{ opacity: 0, x: isRtl ? 40 : -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <form 
              onSubmit={handleSubmit(onSubmit)} 
              className="glass-panel p-8 md:p-10 rounded-3xl flex flex-col gap-6 w-full border border-white/5 shadow-2xl relative"
            >
              {/* Decorative scanline overlay */}
              <div className="absolute inset-0 bg-scan-lines opacity-[0.01] pointer-events-none rounded-3xl" />

              {/* Row: Name & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 relative z-10">
                <div className="flex flex-col gap-2">
                  <label className="font-syne text-[10px] text-white/50 uppercase tracking-wider font-semibold">
                    {t("name")}
                  </label>
                  <input
                    type="text"
                    {...register("name")}
                    className="px-4 py-3.5 rounded-xl bg-white/[0.02] border border-white/10 text-white font-dm-sans text-sm focus:border-brand-cyan focus:shadow-[0_0_15px_rgba(0,212,255,0.15)] focus:bg-white/[0.05] focus:outline-none transition-all duration-300"
                  />
                  {errors.name && (
                    <span className="text-[10px] text-red-400 font-dm-sans mt-0.5">{errors.name.message}</span>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <label className="font-syne text-[10px] text-white/50 uppercase tracking-wider font-semibold">
                    {t("email")}
                  </label>
                  <input
                    type="email"
                    {...register("email")}
                    className="px-4 py-3.5 rounded-xl bg-white/[0.02] border border-white/10 text-white font-dm-sans text-sm focus:border-brand-cyan focus:shadow-[0_0_15px_rgba(0,212,255,0.15)] focus:bg-white/[0.05] focus:outline-none transition-all duration-300"
                  />
                  {errors.email && (
                    <span className="text-[10px] text-red-400 font-dm-sans mt-0.5">{errors.email.message}</span>
                  )}
                </div>
              </div>

              {/* Row: Company & Service */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 relative z-10">
                <div className="flex flex-col gap-2">
                  <label className="font-syne text-[10px] text-white/50 uppercase tracking-wider font-semibold">
                    {t("company")}
                  </label>
                  <input
                    type="text"
                    {...register("company")}
                    className="px-4 py-3.5 rounded-xl bg-white/[0.02] border border-white/10 text-white font-dm-sans text-sm focus:border-brand-cyan focus:shadow-[0_0_15px_rgba(0,212,255,0.15)] focus:bg-white/[0.05] focus:outline-none transition-all duration-300"
                  />
                  {errors.company && (
                    <span className="text-[10px] text-red-400 font-dm-sans mt-0.5">{errors.company.message}</span>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <label className="font-syne text-[10px] text-white/50 uppercase tracking-wider font-semibold">
                    {t("service")}
                  </label>
                  <select
                    {...register("service")}
                    className="px-4 py-3.5 rounded-xl bg-white/[0.02] border border-white/10 text-white/70 font-dm-sans text-sm focus:border-brand-cyan focus:shadow-[0_0_15px_rgba(0,212,255,0.15)] focus:bg-white/[0.05] focus:outline-none transition-all duration-300 select-element cursor-pointer"
                  >
                    <option value="" className="bg-background-dark text-white/50">{t("selectService")}</option>
                    {servicesList.map((svc) => (
                      <option key={svc.key} value={svc.key} className="bg-background-dark text-white">
                        {svc.label}
                      </option>
                    ))}
                  </select>
                  {errors.service && (
                    <span className="text-[10px] text-red-400 font-dm-sans mt-0.5">{errors.service.message}</span>
                  )}
                </div>
              </div>

              {/* Message */}
              <div className="flex flex-col gap-2 relative z-10">
                <label className="font-syne text-[10px] text-white/50 uppercase tracking-wider font-semibold">
                  {t("message")}
                </label>
                <textarea
                  rows={4}
                  {...register("message")}
                  className="px-4 py-3.5 rounded-xl bg-white/[0.02] border border-white/10 text-white font-dm-sans text-sm focus:border-brand-cyan focus:shadow-[0_0_15px_rgba(0,212,255,0.15)] focus:bg-white/[0.05] focus:outline-none transition-all duration-300 resize-none"
                />
                {errors.message && (
                  <span className="text-[10px] text-red-400 font-dm-sans mt-0.5">{errors.message.message}</span>
                )}
              </div>

              {/* Feedback alert */}
              {feedback && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`p-4 rounded-xl border text-xs font-dm-sans relative z-10 ${
                    feedback.type === "success" 
                      ? "bg-brand-cyan/5 border-brand-cyan/20 text-brand-cyan" 
                      : "bg-red-500/5 border-red-500/20 text-red-400"
                  }`}
                >
                  {feedback.text}
                </motion.div>
              )}

              {/* Submit btn */}
              <div className="relative group mt-2 relative z-10">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-brand-cyan to-brand-blue rounded-xl blur opacity-25 group-hover:opacity-60 transition duration-500"></div>
                <button
                  type="submit"
                  disabled={isSending}
                  className="relative w-full py-4 rounded-xl font-bold text-sm bg-brand-navy border border-brand-cyan/35 text-white hover:text-brand-cyan transition-all duration-300 flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <Send className={`w-4 h-4 text-brand-cyan ${isSending ? "animate-pulse" : "group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 transition-transform"}`} />
                  <span>{isSending ? t("sending") : t("submit")}</span>
                </button>
              </div>
            </form>
          </motion.div>

          {/* Right Info Panels */}
          <div className="lg:col-span-5 flex flex-col gap-6 w-full">
            
            {/* Info Cards - staggered on scroll */}
            {[
              { icon: Mail, label: "Email", val: settings.email, href: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(settings.email)}`, external: true, c: "text-brand-cyan", bg: "bg-brand-cyan/5", border: "border-brand-cyan/15" },
              { icon: Phone, label: "Phone", val: settings.phone, href: `tel:${settings.phone}`, dir: "ltr", c: "text-brand-blue", bg: "bg-brand-blue/5", border: "border-brand-blue/15" }
            ].map((panel, idx) => {
              const Icon = panel.icon;
              const Wrapper = panel.href ? "a" : "div";
              return (
                <motion.div
                  key={idx}
                  variants={infoPanelVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  whileHover={{ x: isRtl ? -6 : 6 }}
                  className="w-full"
                >
                  <Wrapper
                    {...(panel.href ? { href: panel.href, ...(panel.external ? { target: "_blank", rel: "noopener noreferrer" } : {}), className: "flex items-center gap-4 glass-panel p-6 rounded-2xl border border-white/5 hover:border-brand-cyan/20 hover:shadow-[0_0_20px_rgba(0,212,255,0.05)] transition-all duration-300 cursor-pointer" } : { className: "flex items-center gap-4 glass-panel p-6 rounded-2xl border border-white/5" })}
                  >
                    <div className={`p-3 rounded-xl ${panel.bg} border ${panel.border} ${panel.c} shrink-0`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col text-start gap-1">
                      <span className="font-syne font-bold text-[10px] text-white/40 uppercase tracking-wider">{panel.label}</span>
                      <span className="font-dm-sans text-sm text-white/80 font-medium break-all" dir={panel.dir}>{panel.val}</span>
                    </div>
                  </Wrapper>
                </motion.div>
              );
            })}

            {/* Direct WhatsApp Widget with Pulsing Green Glow */}
            <motion.div
              variants={infoPanelVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="relative group w-full"
            >
              <div className="absolute -inset-0.5 bg-green-500 rounded-2xl blur opacity-10 group-hover:opacity-40 transition duration-500"></div>
              
              <a
                href={`https://wa.me/${settings.whatsapp}?text=Hello%20DevSmartX%20team,%20I%20am%20interested%20in%20initiating%20a%20project.`}
                target="_blank"
                rel="noopener noreferrer"
                className="relative flex items-center justify-between glass-panel p-6 rounded-2xl border border-green-500/15 hover:border-green-500/35 bg-green-500/[0.01] transition-all duration-300 w-full"
              >
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-green-500/5 border border-green-500/15 text-green-400 shrink-0">
                    <MessageCircle className="w-5 h-5 fill-green-500/5" />
                  </div>
                  <div className="flex flex-col text-start gap-1">
                    <span className="font-syne font-bold text-[10px] text-green-400 uppercase tracking-wider">WhatsApp Link</span>
                    <span className="font-dm-sans text-sm text-white/80 font-medium">
                      {isRtl ? "محادثة مشفرة فورية" : "Instant Secure Chat"}
                    </span>
                  </div>
                </div>
                <Send className="w-4 h-4 text-white/30 group-hover:text-green-400 group-hover:translate-x-0.5 transition-all rtl:scale-x-[-1] rtl:group-hover:-translate-x-0.5" />
              </a>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
