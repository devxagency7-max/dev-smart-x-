"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Send, MessageCircle, CheckCircle2, Loader2 } from "lucide-react";
import { SITE, whatsappLink, mailtoLink } from "@/content/site";
import { SERVICES } from "@/content/services";

// Two ways out: WhatsApp (the message is handed to the visitor's WhatsApp) or
// email, sent straight to the company inbox by /api/contact (Resend). If the
// email can't be sent, the visitor's own mail app opens as a fallback.
const INPUT =
  "px-4 py-3.5 rounded-xl bg-white/[0.02] border border-white/10 text-white font-dm-sans text-sm focus:border-brand-cyan focus:shadow-[0_0_15px_rgba(0,212,255,0.15)] focus:bg-white/[0.05] focus:outline-none transition-all duration-300";
const LABEL = "font-syne text-[11px] text-white/50 tracking-wider font-semibold";

export default function ContactSection() {
  const locale = useLocale();
  const isRtl = locale === "ar";

  const [form, setForm] = useState({ name: "", email: "", phone: "", company: "", service: "", message: "", website: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  const compose = () => {
    const svc = SERVICES.find((s) => s.id === form.service);
    const svcName = svc ? (isRtl ? svc.title.ar : svc.title.en) : "—";
    return isRtl
      ? `أهلاً DevSmartX 👋\n\nالاسم: ${form.name}\nالشركة: ${form.company || "—"}\nالخدمة: ${svcName}${form.phone ? `\nالموبايل: ${form.phone}` : ""}\n\n${form.message}`
      : `Hi DevSmartX 👋\n\nName: ${form.name}\nCompany: ${form.company || "—"}\nService: ${svcName}${form.phone ? `\nPhone: ${form.phone}` : ""}\n\n${form.message}`;
  };

  const valid = () => {
    if (form.name.trim().length < 2 || form.message.trim().length < 5) {
      setError(isRtl ? "اكتب اسمك وتفاصيل بسيطة عن اللي محتاجه." : "Please add your name and a few words about what you need.");
      return false;
    }
    setError("");
    return true;
  };

  const sendWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid()) return;
    window.open(whatsappLink(compose()), "_blank", "noopener,noreferrer");
  };

  const sendEmail = async () => {
    if (!valid()) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      setError(isRtl ? "اكتب إيميلك عشان نقدر نرد عليك." : "Add your email so we can reply.");
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, locale }),
      });
      if (res.status === 429) {
        setStatus("idle");
        setError(isRtl ? "بعتّ رسايل كتير ورا بعض — جرّب كمان شوية أو كلمنا واتساب." : "Too many messages in a row — try again shortly, or reach us on WhatsApp.");
        return;
      }
      if (!res.ok) throw new Error(String(res.status));
      setStatus("sent");
      setForm({ name: "", email: "", phone: "", company: "", service: "", message: "", website: "" });
    } catch {
      // The message still gets to us: through the visitor's own mail app.
      setStatus("idle");
      const subject = isRtl ? `مشروع جديد — ${form.name}` : `New project — ${form.name}`;
      window.location.href = mailtoLink(subject, compose());
    }
  };

  const channels = [
    { icon: MessageCircle, label: isRtl ? "واتساب" : "WhatsApp", val: isRtl ? "أسرع طريقة — بنرد في نفس اليوم" : "Fastest — we reply the same day", href: whatsappLink(isRtl ? "أهلاً DevSmartX، عندي مشروع وعايز أتكلم معاكم." : "Hi DevSmartX, I have a project I'd like to discuss."), external: true, tone: "green" },
    { icon: Mail, label: isRtl ? "الإيميل" : "Email", val: SITE.email, href: mailtoLink(isRtl ? "استفسار عن مشروع" : "Project enquiry"), dir: "ltr", tone: "cyan" },
    { icon: Phone, label: isRtl ? "التليفون" : "Phone", val: SITE.phone, href: `tel:${SITE.phoneHref}`, dir: "ltr", tone: "blue" },
    { icon: MapPin, label: isRtl ? "المكان" : "Location", val: isRtl ? SITE.location.ar : SITE.location.en, tone: "blue" },
  ] as const;

  const TONE = {
    green: "bg-green-500/5 border-green-500/15 text-green-400",
    cyan: "bg-brand-cyan/5 border-brand-cyan/15 text-brand-cyan",
    blue: "bg-brand-blue/5 border-brand-blue/15 text-brand-blue-glow",
  };

  return (
    <section id="contact" className="relative py-28 px-6 overflow-hidden border-t border-white/5">
      <div className="absolute top-1/2 left-0 w-[450px] h-[450px] ambient-light-cyan -z-10 opacity-15 pointer-events-none" />
      <div className="absolute bottom-12 right-12 w-[300px] h-[300px] ambient-light-blue -z-10 opacity-10 pointer-events-none" />

      <div className="max-w-7xl mx-auto flex flex-col gap-16">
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
          <h2 className="section-title">{isRtl ? "يلا نبدأ مشروعك" : "Let's Start Your Project"}</h2>
          <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
          <p className="text-white/55 text-lg leading-relaxed font-dm-sans">
            {isRtl
              ? "احكيلنا محتاج إيه، والرسالة هتوصلنا على واتساب أو الإيميل على طول."
              : "Tell us what you need — the message goes straight to us on WhatsApp or email."}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <motion.div
            className="lg:col-span-7 w-full"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <form onSubmit={sendWhatsApp} className="relative glass-panel p-8 md:p-10 rounded-3xl flex flex-col gap-6 w-full border border-white/5 shadow-2xl" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <label className="flex flex-col gap-2">
                  <span className={LABEL}>{isRtl ? "اسمك" : "Your name"} *</span>
                  <input type="text" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={INPUT} />
                </label>
                <label className="flex flex-col gap-2">
                  <span className={LABEL}>{isRtl ? "الشركة / النشاط" : "Company / business"}</span>
                  <input type="text" autoComplete="organization" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className={INPUT} />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <label className="flex flex-col gap-2">
                  <span className={LABEL}>{isRtl ? "الإيميل" : "Email"} <span className="text-white/30 font-normal">{isRtl ? "(للإرسال بالإيميل)" : "(to send by email)"}</span></span>
                  <input type="email" dir="ltr" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={INPUT} />
                </label>
                <label className="flex flex-col gap-2">
                  <span className={LABEL}>{isRtl ? "الموبايل" : "Phone"}</span>
                  <input type="tel" dir="ltr" autoComplete="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={INPUT} />
                </label>
              </div>
              {/* Honeypot: hidden from people, filled by bots. */}
              <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className="absolute -left-[9999px] w-px h-px opacity-0" />

              <label className="flex flex-col gap-2">
                <span className={LABEL}>{isRtl ? "محتاج إيه؟" : "What do you need?"}</span>
                <select value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })} className={`${INPUT} text-white/80 select-element cursor-pointer`}>
                  <option value="" className="bg-background-dark text-white/50">{isRtl ? "اختار خدمة (اختياري)" : "Pick a service (optional)"}</option>
                  {SERVICES.map((s) => (
                    <option key={s.id} value={s.id} className="bg-background-dark text-white">
                      {isRtl ? s.title.ar : s.title.en}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-2">
                <span className={LABEL}>{isRtl ? "احكيلنا عن المشروع" : "Tell us about the project"} *</span>
                <textarea rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className={`${INPUT} resize-none`} />
              </label>

              {error && <p className="text-xs text-red-400 font-dm-sans" role="alert">{error}</p>}
              {status === "sent" && (
                <p className="flex items-center gap-2 text-sm text-green-400 font-dm-sans" role="status">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  {isRtl ? "رسالتك وصلتنا — هنرد عليك على إيميلك في أقرب وقت." : "Got it — we'll reply to your email shortly."}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1">
                <button
                  type="submit"
                  className="py-4 rounded-xl font-bold text-sm bg-green-600/90 hover:bg-green-500 text-white transition-all duration-300 flex items-center justify-center gap-2.5 cursor-pointer shadow-[0_0_24px_rgba(34,197,94,0.25)]"
                >
                  <MessageCircle className="w-4 h-4" />
                  {isRtl ? "ابعت على واتساب" : "Send on WhatsApp"}
                </button>
                <button
                  type="button"
                  onClick={sendEmail}
                  disabled={status === "sending"}
                  className="py-4 rounded-xl disabled:opacity-60 disabled:cursor-wait font-bold text-sm bg-brand-navy border border-brand-cyan/35 text-white hover:text-brand-cyan transition-all duration-300 flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  {status === "sending" ? <Loader2 className="w-4 h-4 text-brand-cyan animate-spin" /> : <Send className="w-4 h-4 text-brand-cyan rtl:-scale-x-100" />}
                  {status === "sending" ? (isRtl ? "بيتبعت..." : "Sending...") : isRtl ? "ابعت بالإيميل" : "Send by email"}
                </button>
              </div>
            </form>
          </motion.div>

          <div className="lg:col-span-5 flex flex-col gap-4 w-full">
            {channels.map((c, idx) => {
              const Icon = c.icon;
              const inner = (
                <>
                  <div className={`p-3 rounded-xl border shrink-0 ${TONE[c.tone]}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col text-start gap-1 min-w-0">
                    <span className="font-syne font-bold text-[11px] text-white/40 tracking-wider">{c.label}</span>
                    <span className="font-dm-sans text-sm text-white/80 font-medium break-words" dir={"dir" in c ? c.dir : undefined}>{c.val}</span>
                  </div>
                </>
              );
              const cls = "flex items-center gap-4 glass-panel p-5 rounded-2xl border border-white/5 transition-all duration-300";
              return (
                <motion.div
                  key={c.label}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: idx * 0.08 }}
                >
                  {"href" in c ? (
                    <a
                      href={c.href}
                      {...("external" in c ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className={`${cls} hover:border-brand-cyan/25 hover:-translate-y-0.5`}
                    >
                      {inner}
                    </a>
                  ) : (
                    <div className={cls}>{inner}</div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
