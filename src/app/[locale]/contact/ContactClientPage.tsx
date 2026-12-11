"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { createLead, SubmissionError } from "@/lib/data-service";
import {
  Mail, Phone, MapPin, MessageSquare, CheckCircle,
  Send, Clock, Loader2
} from "lucide-react";

const SERVICES = [
  { en: "Artificial Intelligence Solutions", ar: "حلول الذكاء الاصطناعي" },
  { en: "Enterprise Software / ERP", ar: "برامج مؤسسية / ERP" },
  { en: "Web Development", ar: "تطوير الويب" },
  { en: "Mobile Applications", ar: "تطبيقات الجوال" },
  { en: "AI Automation Pipelines", ar: "خطوط أتمتة الذكاء الاصطناعي" },
  { en: "Computer Vision", ar: "الرؤية الحاسوبية" },
  { en: "Other", ar: "أخرى" },
];

export default function ContactClientPage({ settings }: { settings: any }) {
  const locale = useLocale();
  const isRtl = locale === "ar";

  const [form, setForm] = useState({
    name: "",
    email: "",
    company: "",
    phone: "",
    service: "",
    message: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [errorText, setErrorText] = useState("");

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = isRtl ? "الاسم مطلوب" : "Name is required";
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email))
      e.email = isRtl ? "البريد الإلكتروني غير صالح" : "Valid email required";
    if (!form.message.trim()) e.message = isRtl ? "الرسالة مطلوبة" : "Message is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setStatus("sending");
    try {
      await createLead({ ...form, locale });
      setStatus("success");
      setErrorText("");
      setForm({ name: "", email: "", company: "", phone: "", service: "", message: "" });
    } catch (error) {
      // Show the server's reason (validation, rate limit) when it gave one.
      setErrorText(error instanceof SubmissionError ? error.message : "");
      if (error instanceof SubmissionError && error.fields) setErrors(error.fields);
      setStatus("error");
    }
  };

  const inputClass = (field: string) =>
    `w-full px-4 py-3.5 rounded-xl bg-white/[0.04] border ${
      errors[field] ? "border-red-500/50" : "border-white/8"
    } text-white placeholder-white/25 text-sm font-dm-sans outline-none focus:border-brand-cyan/50 focus:bg-white/[0.06] transition-all duration-200`;

  const labelClass = "block text-xs font-bold font-syne uppercase tracking-wider text-white/40 mb-2";

  return (
    <main className="min-h-screen bg-transparent pt-28 pb-24 px-6 overflow-x-hidden">
      <div className="fixed inset-0 pointer-events-none -z-10">
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] rounded-full bg-brand-blue-electric/7 blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] rounded-full bg-brand-cyan/5 blur-[100px]" />
      </div>

      <div className="max-w-7xl mx-auto flex flex-col gap-12">

        {/* Header */}
        <motion.div
          className="text-center flex flex-col items-center gap-5"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <span className="text-xs font-bold font-syne uppercase tracking-[0.25em] text-brand-cyan">
            {isRtl ? "تواصل معنا" : "Get in Touch"}
          </span>
          <h1 className="text-4xl md:text-6xl font-bold font-syne text-white uppercase tracking-tight">
            {isRtl ? "ابدأ مشروعك" : "Start Your Project"}
          </h1>
          <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
          <p className="text-white/50 text-lg max-w-2xl leading-relaxed font-dm-sans">
            {isRtl
              ? "أخبرنا عن مشروعك وسيتواصل معك فريقنا خلال 24 ساعة."
              : "Tell us about your project and our engineering team will reach out within 24 hours."}
          </p>
        </motion.div>

        {/* Two columns */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">

          {/* Form — 3/5 */}
          <motion.div
            className="lg:col-span-3"
            initial={{ opacity: 0, x: isRtl ? 30 : -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
          >
            <div className="glass-panel rounded-2xl p-8">
              <AnimatePresence mode="wait">
                {status === "success" ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center gap-5 py-12 text-center"
                  >
                    <div className="w-20 h-20 rounded-full bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center">
                      <CheckCircle className="w-10 h-10 text-emerald-400" />
                    </div>
                    <h3 className="font-syne font-bold text-2xl text-white">
                      {isRtl ? "تم الإرسال بنجاح!" : "Message Sent!"}
                    </h3>
                    <p className="text-white/55 font-dm-sans max-w-sm">
                      {isRtl
                        ? "تم استلام رسالتك. سيتواصل معك فريقنا قريباً."
                        : "Your message has been received. Our team will reach out to you shortly."}
                    </p>
                    <button
                      onClick={() => setStatus("idle")}
                      className="px-6 py-2.5 rounded-full border border-white/10 text-white/55 hover:text-brand-cyan hover:border-brand-cyan/30 font-syne text-sm font-bold transition-all"
                    >
                      {isRtl ? "إرسال رسالة أخرى" : "Send Another"}
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    onSubmit={handleSubmit}
                    className="flex flex-col gap-5"
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    {/* Name + Email */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className={labelClass}>{isRtl ? "الاسم الكامل" : "Full Name"} *</label>
                        <input
                          type="text"
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          placeholder={isRtl ? "الاسم الكامل" : "John Smith"}
                          className={inputClass("name")}
                        />
                        {errors.name && <p className="text-red-400 text-xs mt-1 font-dm-sans">{errors.name}</p>}
                      </div>
                      <div>
                        <label className={labelClass}>{isRtl ? "البريد الإلكتروني" : "Business Email"} *</label>
                        <input
                          type="email"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          placeholder={isRtl ? "example@company.com" : "john@company.com"}
                          className={inputClass("email")}
                          dir="ltr"
                        />
                        {errors.email && <p className="text-red-400 text-xs mt-1 font-dm-sans">{errors.email}</p>}
                      </div>
                    </div>

                    {/* Company + Phone */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className={labelClass}>{isRtl ? "اسم الشركة" : "Company Name"}</label>
                        <input
                          type="text"
                          value={form.company}
                          onChange={(e) => setForm({ ...form, company: e.target.value })}
                          placeholder={isRtl ? "اسم شركتك" : "Your Company"}
                          className={inputClass("company")}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>{isRtl ? "رقم الهاتف" : "Phone Number"}</label>
                        <input
                          type="tel"
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
                          placeholder="+20 100 000 0000"
                          className={inputClass("phone")}
                          dir="ltr"
                        />
                      </div>
                    </div>

                    {/* Service */}
                    <div>
                      <label className={labelClass}>{isRtl ? "الخدمة المطلوبة" : "Service of Interest"}</label>
                      <select
                        value={form.service}
                        onChange={(e) => setForm({ ...form, service: e.target.value })}
                        className={`${inputClass("service")} cursor-pointer`}
                      >
                        <option value="" className="bg-gray-900">
                          {isRtl ? "اختر خدمة..." : "Select a service..."}
                        </option>
                        {SERVICES.map((s) => (
                          <option key={s.en} value={s.en} className="bg-gray-900">
                            {isRtl ? s.ar : s.en}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Message */}
                    <div>
                      <label className={labelClass}>{isRtl ? "الرسالة / وصف المشروع" : "Message / Project Brief"} *</label>
                      <textarea
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        rows={5}
                        placeholder={isRtl ? "صف مشروعك أو استفسارك بالتفصيل..." : "Describe your project or inquiry in detail..."}
                        className={`${inputClass("message")} resize-none`}
                      />
                      {errors.message && <p className="text-red-400 text-xs mt-1 font-dm-sans">{errors.message}</p>}
                    </div>

                    {/* Error */}
                    {status === "error" && (
                      <p className="text-red-400 text-sm font-dm-sans text-center leading-relaxed">
                        {errorText ||
                          (isRtl
                            ? "فشل الإرسال. يرجى المحاولة مرة أخرى."
                            : "Failed to send. Please try again or contact us via WhatsApp.")}
                      </p>
                    )}

                    {/* Submit */}
                    <button
                      type="submit"
                      disabled={status === "sending"}
                      className="flex items-center justify-center gap-3 px-8 py-4 rounded-xl bg-brand-blue-electric text-white font-bold font-syne text-sm shadow-[0_0_25px_rgba(47, 111, 228,0.3)] hover:shadow-[0_0_40px_rgba(95, 168, 255,0.5)] hover:bg-brand-blue-glow disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-300 cursor-pointer"
                    >
                      {status === "sending" ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          {isRtl ? "جارٍ الإرسال..." : "Sending..."}
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          {isRtl ? "إرسال الرسالة" : "Send Message"}
                        </>
                      )}
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Contact Info — 2/5 */}
          <motion.div
            className="lg:col-span-2 flex flex-col gap-6"
            initial={{ opacity: 0, x: isRtl ? -30 : 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            {/* Contact details */}
            <div className="glass-panel rounded-2xl p-7 flex flex-col gap-6">
              <h3 className="font-syne font-bold text-lg text-white uppercase tracking-wide">
                {isRtl ? "معلومات التواصل" : "Contact Information"}
              </h3>

              <div className="flex flex-col gap-5">
                <a
                  href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(settings.email)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-4"
                >
                  <div className="p-2.5 rounded-lg bg-brand-cyan/5 border border-brand-cyan/15 text-brand-cyan group-hover:bg-brand-cyan group-hover:text-brand-navy transition-all duration-300 shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs text-white/35 font-syne uppercase tracking-wider">
                      {isRtl ? "البريد الإلكتروني" : "Email"}
                    </div>
                    <div className="text-white/80 text-sm font-dm-sans group-hover:text-brand-cyan transition-colors">
                      {settings.email}
                    </div>
                  </div>
                </a>

                <a
                  href={`tel:${settings.phone}`}
                  className="group flex items-center gap-4"
                >
                  <div className="p-2.5 rounded-lg bg-brand-cyan/5 border border-brand-cyan/15 text-brand-cyan group-hover:bg-brand-cyan group-hover:text-brand-navy transition-all duration-300 shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs text-white/35 font-syne uppercase tracking-wider">
                      {isRtl ? "الهاتف" : "Phone"}
                    </div>
                    <div className="text-white/80 text-sm font-dm-sans group-hover:text-brand-cyan transition-colors" dir="ltr">
                      {settings.phone}
                    </div>
                  </div>
                </a>

                <a
                  href={`https://wa.me/${settings.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-4"
                >
                  <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 group-hover:bg-emerald-400 group-hover:text-white transition-all duration-300 shrink-0">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs text-white/35 font-syne uppercase tracking-wider">WhatsApp</div>
                    <div className="text-emerald-400 text-sm font-dm-sans group-hover:text-emerald-300 transition-colors">
                      {isRtl ? "تواصل عبر واتساب" : "Chat on WhatsApp"}
                    </div>
                  </div>
                </a>
              </div>

              {/* Response time badge */}
              <div className="flex items-center gap-3 pt-4 border-t border-white/5">
                <Clock className="w-4 h-4 text-brand-cyan" />
                <span className="text-white/45 text-xs font-dm-sans">
                  {isRtl ? "نرد خلال 24 ساعة" : "We reply within 24 hours"}
                </span>
              </div>
            </div>

            {/* Map */}
            <div className="glass-panel rounded-2xl overflow-hidden h-64">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3452.5!2d31.2357!3d30.0444!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x145840c8f4a1d!2sCairo%2C+Egypt!5e0!3m2!1sen!2seg!4v1"
                width="100%"
                height="100%"
                style={{ border: 0, filter: "invert(90%) hue-rotate(180deg) saturate(0.5)" }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="DevSmartX Location — Cairo & Beni Suef, Egypt"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </main>
  );
}
