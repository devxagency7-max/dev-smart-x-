"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay, EffectFade } from "swiper/modules";
import { Star, X, CheckCircle, MessageSquarePlus } from "lucide-react";
import { createTestimonial, SubmissionError } from "@/lib/data-service";

// Import Swiper styles
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/effect-fade";

interface TestimonialsSectionProps {
  testimonials: any[];
}

export default function TestimonialsSection({ testimonials }: TestimonialsSectionProps) {
  const t = useTranslations("Testimonials");
  const locale = useLocale();
  const isRtl = locale === "ar";

  const [showForm, setShowForm] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ author: "", company: "", rating: 5, text: "" });
  const [hoverRating, setHoverRating] = useState(0);
  const [submitError, setSubmitError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.author.trim() || !form.company.trim() || !form.text.trim()) return;
    setSubmitting(true);
    setSubmitError("");
    try {
      await createTestimonial(form);
      setSubmitted(true);
      setForm({ author: "", company: "", rating: 5, text: "" });
    } catch (error) {
      // Previously a failed submit silently did nothing.
      setSubmitError(
        error instanceof SubmissionError
          ? error.message
          : "Could not submit your review. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const closeModal = () => {
    setShowForm(false);
    setSubmitted(false);
  };

  return (
    <section id="testimonials" className="relative py-28 px-6 overflow-hidden border-t border-white/5">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-brand-navy/10 to-transparent -z-10" />
      <div className="absolute top-1/2 left-1/4 w-[400px] h-[400px] ambient-light-cyan -z-10 opacity-12 pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 w-[300px] h-[300px] ambient-light-blue -z-10 opacity-10 pointer-events-none" />

      <div className="max-w-5xl mx-auto flex flex-col gap-16">

        {/* Section Header */}
        <motion.div
          className="text-center flex flex-col items-center gap-4"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <span className="text-base md:text-lg font-bold font-syne uppercase tracking-[0.25em] text-brand-cyan">
            {isRtl ? "ماذا يقول عملاؤنا" : "Client Voices"}
          </span>
          <h2 className="section-title">
            {t("title")}
          </h2>
          <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
          <p className="text-white/50 text-base md:text-lg leading-relaxed font-dm-sans max-w-2xl">
            {t("subtitle")}
          </p>
        </motion.div>

        {/* Slider */}
        {testimonials.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="w-full"
        >
          <Swiper
            modules={[Pagination, Autoplay]}
            spaceBetween={32}
            slidesPerView={1}
            pagination={{ clickable: true }}
            autoplay={{ delay: 7000, disableOnInteraction: false, pauseOnMouseEnter: true }}
            dir={isRtl ? "rtl" : "ltr"}
            key={isRtl ? "rtl" : "ltr"}
            className="pb-14"
          >
            {testimonials.map((test) => (
              <SwiperSlide key={test.id}>
                <div className="glass-panel rounded-3xl overflow-hidden">
                  {/* Top accent bar */}
                  <div className="h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />

                  <div className="p-8 md:p-14 flex flex-col gap-8 relative">
                    {/* Giant decorative quote mark */}
                    <div
                      className={`absolute top-6 ${isRtl ? "left-8" : "right-8"} font-syne font-bold text-[96px] leading-none text-brand-cyan/5 select-none pointer-events-none`}
                    >
                      "
                    </div>

                    {/* Stars */}
                    <div className="flex items-center gap-1">
                      {[...Array(test.rating || 5)].map((_, i) => (
                        <Star
                          key={i}
                          className="w-4 h-4 text-brand-cyan fill-brand-cyan drop-shadow-[0_0_4px_rgba(0,212,255,0.6)]"
                        />
                      ))}
                    </div>

                    {/* Quote */}
                    <blockquote className="text-white/80 text-lg md:text-xl leading-[1.85] font-dm-sans italic relative z-10">
                      &ldquo;{isRtl ? test.text_ar : test.text_en}&rdquo;
                    </blockquote>

                    {/* Author */}
                    <div className="flex items-center gap-4 border-t border-white/5 pt-6">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-brand-navy to-brand-cyan/25 border border-brand-cyan/20 flex items-center justify-center text-brand-cyan font-bold font-syne text-lg shadow-[0_0_15px_rgba(0,212,255,0.1)]">
                        {test.author.charAt(0)}
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <span className="font-syne font-bold text-sm text-white">
                          {test.author}
                        </span>
                        <span className="font-dm-sans text-xs text-brand-cyan/70 uppercase tracking-wider">
                          {test.company}
                        </span>
                      </div>

                      {/* Verified badge */}
                      <div className="ms-auto flex items-center gap-1.5 px-3 py-1 rounded-full border border-brand-cyan/15 bg-brand-cyan/5 text-brand-cyan text-[10px] font-syne font-bold uppercase tracking-widest">
                        <div className="w-1.5 h-1.5 rounded-full bg-brand-cyan animate-pulse" />
                        <span>{isRtl ? "موثّق" : "Verified"}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </motion.div>
        )}

        {/* Leave a Review CTA */}
        <div className="flex justify-center">
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2.5 px-6 py-3 rounded-full border border-brand-cyan/25 bg-brand-cyan/5 text-brand-cyan hover:bg-brand-cyan hover:text-brand-navy font-syne font-bold text-sm uppercase tracking-wider transition-all duration-300 cursor-pointer"
          >
            <MessageSquarePlus className="w-4 h-4" />
            <span>{isRtl ? "شاركنا رأيك" : "Leave a Review"}</span>
          </button>
        </div>
      </div>

      {/* Review Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-brand-navy/80 backdrop-blur-sm px-6"
            onClick={closeModal}
          >
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel rounded-3xl p-8 md:p-10 w-full max-w-lg relative"
            >
              <button onClick={closeModal} className="absolute top-5 end-5 text-white/40 hover:text-white transition-colors cursor-pointer">
                <X className="w-5 h-5" />
              </button>

              {submitted ? (
                <div className="flex flex-col items-center gap-5 py-8 text-center">
                  <div className="w-16 h-16 rounded-full bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center">
                    <CheckCircle className="w-8 h-8 text-emerald-400" />
                  </div>
                  <h3 className="font-syne font-bold text-xl text-white">
                    {isRtl ? "شكرًا لك!" : "Thank You!"}
                  </h3>
                  <p className="text-white/55 font-dm-sans max-w-sm">
                    {isRtl
                      ? "تم استلام رأيك وسيظهر بعد المراجعة."
                      : "Your review has been received and will appear after approval."}
                  </p>
                  <button
                    onClick={closeModal}
                    className="px-6 py-2.5 rounded-full border border-white/10 text-white/55 hover:text-brand-cyan hover:border-brand-cyan/30 font-syne text-sm font-bold transition-all cursor-pointer"
                  >
                    {isRtl ? "إغلاق" : "Close"}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                  <h3 className="font-syne font-bold text-xl text-white uppercase">
                    {isRtl ? "شاركنا رأيك" : "Share Your Feedback"}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold font-syne uppercase tracking-wider text-white/40 mb-2">
                        {isRtl ? "اسمك" : "Your Name"} *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.author}
                        onChange={(e) => setForm({ ...form, author: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/8 text-white placeholder-white/25 text-sm font-dm-sans outline-none focus:border-brand-cyan/50 transition-all"
                        placeholder={isRtl ? "م. أحمد علي" : "Eng. Ahmed Ali"}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold font-syne uppercase tracking-wider text-white/40 mb-2">
                        {isRtl ? "اسم الشركة" : "Company Name"} *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.company}
                        onChange={(e) => setForm({ ...form, company: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/8 text-white placeholder-white/25 text-sm font-dm-sans outline-none focus:border-brand-cyan/50 transition-all"
                        placeholder={isRtl ? "اسم شركتك" : "Your Company"}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold font-syne uppercase tracking-wider text-white/40 mb-2">
                      {isRtl ? "تقييمك" : "Your Rating"} *
                    </label>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          type="button"
                          key={n}
                          onMouseEnter={() => setHoverRating(n)}
                          onMouseLeave={() => setHoverRating(0)}
                          onClick={() => setForm({ ...form, rating: n })}
                          className="cursor-pointer"
                        >
                          <Star
                            className={`w-7 h-7 transition-colors ${
                              n <= (hoverRating || form.rating)
                                ? "text-brand-cyan fill-brand-cyan drop-shadow-[0_0_4px_rgba(0,212,255,0.6)]"
                                : "text-white/15"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold font-syne uppercase tracking-wider text-white/40 mb-2">
                      {isRtl ? "رأيك" : "Your Review"} *
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={form.text}
                      onChange={(e) => setForm({ ...form, text: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/8 text-white placeholder-white/25 text-sm font-dm-sans outline-none focus:border-brand-cyan/50 transition-all resize-none"
                      placeholder={isRtl ? "اكتب رأيك في تجربتك معنا..." : "Tell us about your experience..."}
                    />
                  </div>

                  {submitError && (
                    <p className="text-red-400 text-sm font-dm-sans leading-relaxed" role="alert">
                      {submitError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-3.5 rounded-xl bg-brand-cyan text-brand-navy font-syne font-bold text-sm uppercase tracking-wider hover:bg-brand-cyan/85 transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {submitting ? (isRtl ? "جارٍ الإرسال..." : "Submitting...") : (isRtl ? "إرسال الرأي" : "Submit Review")}
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
