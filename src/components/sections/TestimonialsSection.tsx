"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { Star, X, MessageSquarePlus, Send } from "lucide-react";
import { TESTIMONIALS } from "@/content/testimonials";
import { whatsappLink } from "@/content/site";

// Reviews live in src/content/testimonials.ts and only real ones go there.
// "Leave a review" never posts anywhere: it opens WhatsApp with the review
// already written, so the team reads it and asks before publishing it.
export default function TestimonialsSection() {
  const locale = useLocale();
  const isRtl = locale === "ar";
  const L = (b: { en: string; ar: string }) => (isRtl ? b.ar : b.en);
  const hasReviews = TESTIMONIALS.length > 0;

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ author: "", company: "", rating: 5, text: "" });
  const [hoverRating, setHoverRating] = useState(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.author.trim() || !form.text.trim()) return;
    const stars = "★".repeat(form.rating) + "☆".repeat(5 - form.rating);
    const msg = isRtl
      ? `رأيي في DevSmartX\n\nالاسم: ${form.author}\nالشركة: ${form.company || "—"}\nالتقييم: ${stars}\n\n${form.text}`
      : `My review of DevSmartX\n\nName: ${form.author}\nCompany: ${form.company || "—"}\nRating: ${stars}\n\n${form.text}`;
    window.open(whatsappLink(msg), "_blank", "noopener,noreferrer");
    setShowForm(false);
    setForm({ author: "", company: "", rating: 5, text: "" });
  };

  return (
    <section id="testimonials" className="relative py-28 px-6 overflow-hidden border-t border-white/5">
      <div className="absolute inset-0 bg-gradient-to-b from-brand-navy/10 to-transparent -z-10" />
      <div className="absolute top-1/2 left-1/4 w-[400px] h-[400px] ambient-light-cyan -z-10 opacity-12 pointer-events-none" />

      <div className="max-w-5xl mx-auto flex flex-col gap-14">
        <motion.div
          className="text-center flex flex-col items-center gap-4"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <span className="text-base md:text-lg font-bold font-syne uppercase tracking-[0.25em] text-brand-cyan">
            {isRtl ? "آراء العملاء" : "Client Voices"}
          </span>
          <h2 className="section-title">
            {hasReviews
              ? (isRtl ? "عملاءنا بيقولوا إيه" : "What Our Clients Say")
              : (isRtl ? "اشتغلت معانا؟" : "Worked With Us?")}
          </h2>
          <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
          <p className="text-white/50 text-base md:text-lg leading-relaxed font-dm-sans max-w-2xl">
            {hasReviews
              ? (isRtl ? "كلام عملاء حقيقيين، بأسمائهم وبإذنهم." : "Real clients, by name and with their permission.")
              : (isRtl
                  ? "رأيك يفرق معانا ومع اللي جاي بعدك. احكيلنا التجربة كانت عاملة إزاي."
                  : "Your words help us and the next client. Tell us how it went.")}
          </p>
        </motion.div>

        {hasReviews && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {TESTIMONIALS.map((t) => (
              <motion.figure
                key={t.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="glass-panel rounded-3xl p-8 flex flex-col gap-6"
              >
                <div className="flex items-center gap-1">
                  {Array.from({ length: t.rating ?? 5 }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-brand-cyan fill-brand-cyan" />
                  ))}
                </div>
                <blockquote className="text-white/80 text-base leading-[1.85] font-dm-sans">
                  &ldquo;{L(t.text)}&rdquo;
                </blockquote>
                <figcaption className="flex items-center gap-4 border-t border-white/5 pt-5 mt-auto">
                  <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-brand-navy to-brand-cyan/25 border border-brand-cyan/20 flex items-center justify-center text-brand-cyan font-bold font-syne">
                    {t.author.charAt(0)}
                  </div>
                  <div className="flex flex-col">
                    <span className="font-syne font-bold text-sm text-white">{t.author}</span>
                    <span className="font-dm-sans text-xs text-white/45">
                      {t.role ? `${L(t.role)} · ` : ""}{L(t.company)}
                    </span>
                  </div>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        )}

        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2.5 px-6 py-3 rounded-full border border-brand-cyan/25 bg-brand-cyan/5 backdrop-blur-md text-brand-cyan hover:bg-brand-blue-electric hover:text-white hover:border-brand-blue-electric font-syne font-bold text-sm transition-all duration-300 cursor-pointer"
          >
            <MessageSquarePlus className="w-4 h-4" />
            <span>{isRtl ? "اكتب رأيك" : "Leave a Review"}</span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-brand-navy/80 backdrop-blur-sm px-6"
            onClick={() => setShowForm(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel rounded-3xl p-8 md:p-10 w-full max-w-lg relative"
              role="dialog"
              aria-modal="true"
            >
              <button type="button" onClick={() => setShowForm(false)} aria-label={isRtl ? "إغلاق" : "Close"} className="absolute top-5 end-5 text-white/40 hover:text-white transition-colors cursor-pointer">
                <X className="w-5 h-5" />
              </button>

              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div className="flex flex-col gap-1.5">
                  <h3 className="font-syne font-bold text-xl text-white">{isRtl ? "اكتب رأيك" : "Share Your Feedback"}</h3>
                  <p className="text-white/45 text-xs font-dm-sans leading-relaxed">
                    {isRtl
                      ? "هيتفتح واتساب والرسالة جاهزة — بس دوس إرسال. مش هننشر حاجة غير بإذنك."
                      : "WhatsApp opens with your message ready — just hit send. Nothing is published without your permission."}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="block text-xs font-bold font-syne tracking-wider text-white/40 mb-2">{isRtl ? "اسمك" : "Your Name"} *</span>
                    <input
                      type="text"
                      required
                      value={form.author}
                      onChange={(e) => setForm({ ...form, author: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/8 text-white placeholder-white/25 text-sm font-dm-sans outline-none focus:border-brand-cyan/50 transition-all"
                    />
                  </label>
                  <label className="block">
                    <span className="block text-xs font-bold font-syne tracking-wider text-white/40 mb-2">{isRtl ? "الشركة" : "Company"}</span>
                    <input
                      type="text"
                      value={form.company}
                      onChange={(e) => setForm({ ...form, company: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/8 text-white placeholder-white/25 text-sm font-dm-sans outline-none focus:border-brand-cyan/50 transition-all"
                    />
                  </label>
                </div>

                <div>
                  <span className="block text-xs font-bold font-syne tracking-wider text-white/40 mb-2">{isRtl ? "تقييمك" : "Your Rating"}</span>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        type="button"
                        key={n}
                        aria-label={`${n}`}
                        onMouseEnter={() => setHoverRating(n)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setForm({ ...form, rating: n })}
                        className="cursor-pointer"
                      >
                        <Star className={`w-7 h-7 transition-colors ${n <= (hoverRating || form.rating) ? "text-brand-cyan fill-brand-cyan" : "text-white/15"}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <label className="block">
                  <span className="block text-xs font-bold font-syne tracking-wider text-white/40 mb-2">{isRtl ? "رأيك" : "Your Review"} *</span>
                  <textarea
                    rows={4}
                    required
                    value={form.text}
                    onChange={(e) => setForm({ ...form, text: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/8 text-white placeholder-white/25 text-sm font-dm-sans outline-none focus:border-brand-cyan/50 transition-all resize-none"
                    placeholder={isRtl ? "التجربة كانت عاملة إزاي؟" : "How was working with us?"}
                  />
                </label>

                <button
                  type="submit"
                  className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-brand-blue-electric text-white font-syne font-bold text-sm hover:shadow-[0_0_30px_rgba(47,111,228,0.5)] transition-all cursor-pointer"
                >
                  <Send className="w-4 h-4 rtl:-scale-x-100" />
                  {isRtl ? "ابعت على واتساب" : "Send on WhatsApp"}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
