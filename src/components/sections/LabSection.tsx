import Image from "next/image";
import Link from "next/link";
import { useLocale } from "next-intl";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { LAB } from "@/content/lab";
import { whatsappLink } from "@/content/site";

/** The concept pieces, on the home page and on /lab. */
export default function LabSection({ page = false }: { page?: boolean }) {
  const ar = useLocale() === "ar";
  const locale = ar ? "ar" : "en";
  const Arrow = ar ? ArrowLeft : ArrowRight;
  const Title = page ? "h1" : "h2";

  return (
    <section id="lab" className="relative py-28 px-6 border-t border-white/5">
      <div className="max-w-7xl mx-auto flex flex-col gap-20">
        <div className="max-w-3xl flex flex-col gap-5">
          <Title className="section-title">{ar ? "موقعك الحالي يقدر يعمل كده؟" : "Can your website do this?"}</Title>
          <p className="text-white/65 text-lg leading-relaxed font-dm-sans">
            {ar
              ? "تصميمين من عندنا، مش شغل عملاء. عملناهم علشان تجرّب بإيدك، وتطلب حاجة ماحدش في مجالك عملها."
              : "Two concepts of our own, not client work. We made them so you can try them, then ask for something nobody in your field has."}
          </p>
        </div>
        <div className="flex flex-col gap-24">
          {LAB.map((p) => {
            const t = (b: { en: string; ar: string }) => b[locale];
            return (
              <article key={p.id} className="lab-piece">
                <Link href={`/${locale}/lab/${p.id}`} className="lab-shot" aria-label={t(p.cta)}>
                  <Image src={`/lab/${p.id}/cover.webp`} alt={t(p.title)} fill sizes="(max-width: 900px) 100vw, 60vw" quality={90} />
                </Link>
                <div className="flex flex-col items-start gap-5">
                  <p className="text-brand-cyan font-semibold">{t(p.kind)}</p>
                  <h3 className="text-3xl lg:text-4xl font-bold leading-tight text-white">{t(p.title)}</h3>
                  <p className="text-white/70 leading-relaxed font-dm-sans">{t(p.summary)}</p>
                  <ul className="flex flex-col gap-2 text-white/80 font-dm-sans">
                    {p.points.map((x) => <li key={x.en} className="ps-4 border-s-2 border-brand-blue-electric">{t(x)}</li>)}
                  </ul>
                  <div className="mt-2 flex flex-wrap items-center gap-x-7 gap-y-3">
                  <Link href={`/${locale}/lab/${p.id}`} className="inline-flex items-center gap-2 min-h-12 px-7 rounded-full bg-brand-blue-electric text-white font-bold hover:bg-brand-blue-glow transition-colors">
                    {t(p.cta)} <Arrow className="w-4 h-4" />
                  </Link>
                  <a href={whatsappLink(t(p.whatsapp))} target="_blank" rel="noopener noreferrer" className="inline-flex items-center min-h-12 text-white/85 underline underline-offset-4 hover:text-white">
                    {ar ? "عايز زيه لمشروعي" : "I want this for my business"}
                  </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
