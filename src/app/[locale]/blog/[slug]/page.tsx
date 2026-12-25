import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getPublishedBlogPosts, getPublishedBlogPostBySlug } from "@/lib/blog-service";

interface BlogPostPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateStaticParams() {
  // Pre-renders the posts that exist at build time; anything published later is
  // rendered on demand and then cached by the revalidate window below.
  const posts = await getPublishedBlogPosts();
  return ["en", "ar"].flatMap(locale => posts.map(p => ({ locale, slug: p.slug })));
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = await getPublishedBlogPostBySlug(slug);
  if (!post) return { title: "Article Not Found | DevSmartX" };

  const isAr = locale === "ar";
  const title = isAr ? post.title_ar : post.title_en;
  const description = isAr ? post.excerpt_ar : post.excerpt_en;
  const url = `https://devsmartx.com/${locale}/blog/${slug}`;

  return {
    title: `${title} | DevSmartX`,
    description,
    keywords: post.keywords,
    alternates: {
      canonical: url,
      languages: {
        en: `https://devsmartx.com/en/blog/${slug}`,
        ar: `https://devsmartx.com/ar/blog/${slug}`,
        "x-default": `https://devsmartx.com/en/blog/${slug}`,
      },
    },
    openGraph: { title, description, url, type: "article", publishedTime: post.date },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const post = await getPublishedBlogPostBySlug(slug);
  if (!post) notFound();

  const isAr = locale === "ar";
  const title = isAr ? post.title_ar : post.title_en;
  const content = isAr ? post.content_ar : post.content_en;
  const url = `https://devsmartx.com/${locale}/blog/${slug}`;

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description: isAr ? post.excerpt_ar : post.excerpt_en,
    datePublished: post.date,
    dateModified: post.date,
    author: { "@type": "Organization", name: "DevSmartX", url: "https://devsmartx.com" },
    publisher: { "@type": "Organization", name: "DevSmartX", url: "https://devsmartx.com" },
    mainEntityOfPage: url,
    inLanguage: locale,
    keywords: (post.keywords || []).join(", "),
  };
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: isAr ? "الرئيسية" : "Home", item: `https://devsmartx.com/${locale}` },
      { "@type": "ListItem", position: 2, name: isAr ? "المدونة" : "Blog", item: `https://devsmartx.com/${locale}/blog` },
      { "@type": "ListItem", position: 3, name: title, item: url },
    ],
  };

  return (
    <main className="min-h-screen bg-transparent pt-28 pb-24 px-6 overflow-x-hidden">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <div className="fixed inset-0 pointer-events-none -z-10">
        <div className="absolute top-1/4 right-0 w-[500px] h-[500px] rounded-full bg-brand-blue-electric/7 blur-[120px]" />
        <div className="absolute bottom-1/3 left-0 w-[400px] h-[400px] rounded-full bg-brand-cyan/5 blur-[100px]" />
      </div>

      <article className="max-w-3xl mx-auto flex flex-col gap-8">
        <Link
          href={`/${locale}/blog`}
          className="inline-flex items-center gap-2 text-sm font-syne font-bold text-white/40 hover:text-brand-cyan transition-colors w-fit"
        >
          <ArrowLeft className={`w-4 h-4 ${isAr ? "rotate-180" : ""}`} />
          {isAr ? "العودة إلى المدونة" : "Back to Blog"}
        </Link>

        <header className="flex flex-col gap-4">
          {post.coverImage && (
            <img
              src={post.coverImage}
              alt=""
              className="w-full h-56 md:h-72 object-cover rounded-2xl border border-white/10"
            />
          )}
          <span className="text-[10px] font-bold font-syne uppercase tracking-wider text-brand-cyan">{post.category}</span>
          <h1 className="text-3xl md:text-5xl font-extrabold font-syne text-white leading-tight">{title}</h1>
          <time dateTime={post.date} className="text-white/35 text-sm font-dm-sans">
            {new Date(post.date).toLocaleDateString(isAr ? "ar-EG" : "en-US", { year: "numeric", month: "long", day: "numeric" })}
          </time>
          <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-brand-cyan to-transparent" />
        </header>

        <div className="prose prose-invert max-w-none font-dm-sans text-white/65 text-base leading-relaxed whitespace-pre-line">
          {content}
        </div>

        <div className="mt-8 p-6 rounded-2xl border border-white/10 bg-white/[0.02] flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-white/60 text-sm font-dm-sans">
            {isAr ? "هل تريد بناء نظام مشابه لشركتك؟" : "Want to build something like this for your business?"}
          </p>
          <Link
            href={`/${locale}/contact`}
            className="px-6 py-3 rounded-xl font-syne font-bold text-sm text-[#02050A] bg-brand-cyan hover:shadow-[0_0_30px_rgba(95,168,255,0.5)] transition-all duration-300 whitespace-nowrap"
          >
            {isAr ? "تواصل معنا" : "Contact Us"}
          </Link>
        </div>
      </article>
    </main>
  );
}

export const revalidate = 3600;
