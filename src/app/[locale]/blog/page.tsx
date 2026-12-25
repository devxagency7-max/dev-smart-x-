import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import Link from "next/link";
import { getPublishedBlogPosts } from "@/lib/blog-service";
import { ArrowRight } from "lucide-react";

interface BlogPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: BlogPageProps): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === "ar";
  const title = isAr ? "المدونة | DevSmartX — رؤى الذكاء الاصطناعي والبرمجيات" : "Blog | DevSmartX — AI & Software Engineering Insights";
  const description = isAr
    ? "مقالات وأدلة حول الذكاء الاصطناعي، البرمجيات المخصصة، الأتمتة، والتحول الرقمي للشركات في مصر والمنطقة."
    : "Articles and guides on AI, custom software, automation, and digital transformation for businesses in Egypt and the MENA region.";
  const url = `https://devsmartx.com/${locale}/blog`;

  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        en: "https://devsmartx.com/en/blog",
        ar: "https://devsmartx.com/ar/blog",
        "x-default": "https://devsmartx.com/en/blog",
      },
    },
    openGraph: { title, description, url, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function BlogPage({ params }: BlogPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const isAr = locale === "ar";

  // Articles now come from the CMS; drafts are filtered out server-side.
  const posts = await getPublishedBlogPosts();

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: isAr ? "الرئيسية" : "Home", item: `https://devsmartx.com/${locale}` },
      { "@type": "ListItem", position: 2, name: isAr ? "المدونة" : "Blog", item: `https://devsmartx.com/${locale}/blog` },
    ],
  };
  const blogJsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: isAr ? "مدونة DevSmartX" : "DevSmartX Blog",
    url: `https://devsmartx.com/${locale}/blog`,
    publisher: { "@type": "Organization", name: "DevSmartX", url: "https://devsmartx.com" },
    blogPost: posts.map(p => ({
      "@type": "BlogPosting",
      headline: isAr ? p.title_ar : p.title_en,
      url: `https://devsmartx.com/${locale}/blog/${p.slug}`,
      datePublished: p.date,
    })),
  };

  return (
    <main className="min-h-screen bg-transparent pt-28 pb-24 px-6 overflow-x-hidden">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogJsonLd) }} />

      <div className="fixed inset-0 pointer-events-none -z-10">
        <div className="absolute top-1/4 right-0 w-[500px] h-[500px] rounded-full bg-brand-blue-electric/7 blur-[120px]" />
        <div className="absolute bottom-1/3 left-0 w-[400px] h-[400px] rounded-full bg-brand-cyan/5 blur-[100px]" />
      </div>

      <div className="max-w-6xl mx-auto flex flex-col gap-14">
        <div className="text-center flex flex-col items-center gap-4">
          <span className="text-base md:text-lg font-bold font-syne uppercase tracking-[0.28em] text-brand-cyan">
            {isAr ? "المدونة" : "Insights"}
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold font-syne text-white uppercase tracking-tight leading-tight">
            {isAr ? "أفكار حول الذكاء الاصطناعي والبرمجيات" : "AI & Software Engineering Insights"}
          </h1>
          <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
          <p className="text-white/50 text-lg max-w-2xl leading-relaxed font-dm-sans">
            {isAr
              ? "مقالات عملية حول الذكاء الاصطناعي والأتمتة والبرمجيات المخصصة والتحول الرقمي — من فريق DevSmartX في القاهرة."
              : "Practical articles on AI, automation, custom software, and digital transformation — from the DevSmartX team in Cairo."}
          </p>
        </div>

        {posts.length === 0 && (
          <p className="text-center text-white/40 font-dm-sans py-12">
            {isAr ? "لا توجد مقالات منشورة بعد." : "No articles published yet."}
          </p>
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map(post => (
            <Link
              key={post.slug}
              href={`/${locale}/blog/${post.slug}`}
              className="group flex flex-col gap-3 p-6 rounded-2xl border border-white/10 bg-white/[0.02] hover:border-brand-cyan/40 hover:bg-white/[0.04] transition-all duration-300"
            >
              {post.coverImage && (
                <img
                  src={post.coverImage}
                  alt=""
                  className="w-full h-36 object-cover rounded-xl border border-white/10 mb-1"
                />
              )}
              <span className="text-[10px] font-bold font-syne uppercase tracking-wider text-brand-cyan">{post.category}</span>
              <h2 className="font-syne font-black text-lg text-white leading-snug group-hover:text-brand-cyan transition-colors">
                {isAr ? post.title_ar : post.title_en}
              </h2>
              <p className="text-white/50 text-sm leading-relaxed font-dm-sans line-clamp-3">
                {isAr ? post.excerpt_ar : post.excerpt_en}
              </p>
              <span className="mt-auto flex items-center gap-2 text-sm font-syne font-bold text-white/40 group-hover:text-brand-cyan transition-colors">
                {isAr ? "اقرأ المزيد" : "Read more"}
                <ArrowRight className={`w-4 h-4 ${isAr ? "rotate-180" : ""} group-hover:translate-x-1 transition-transform`} />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}

export const revalidate = 3600;
