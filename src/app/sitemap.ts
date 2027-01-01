import type { MetadataRoute } from "next";
import { PROJECTS } from "@/content/projects";
import { BLOG_POSTS } from "@/lib/blog-data";
import { SITE } from "@/content/site";

const locales = ["en", "ar"] as const;

const STATIC_ROUTES: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
  { path: "", priority: 1.0, changeFrequency: "weekly" },
  { path: "/portfolio", priority: 0.9, changeFrequency: "weekly" },
  { path: "/lab", priority: 0.9, changeFrequency: "monthly" },
  { path: "/lab/awan", priority: 0.8, changeFrequency: "monthly" },
  { path: "/lab/dar", priority: 0.8, changeFrequency: "monthly" },
  { path: "/services", priority: 0.9, changeFrequency: "monthly" },
  { path: "/about", priority: 0.8, changeFrequency: "monthly" },
  { path: "/clients", priority: 0.7, changeFrequency: "monthly" },
  { path: "/profile", priority: 0.5, changeFrequency: "monthly" },
  { path: "/contact", priority: 0.6, changeFrequency: "monthly" },
  { path: "/blog", priority: 0.7, changeFrequency: "weekly" },
];

function alternates(path: string) {
  return {
    languages: {
      en: `${SITE.url}/en${path}`,
      ar: `${SITE.url}/ar${path}`,
      "x-default": `${SITE.url}/en${path}`,
    },
  };
}

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];
  const add = (path: string, priority: number, changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"], lastModified = new Date()) => {
    for (const locale of locales) {
      entries.push({ url: `${SITE.url}/${locale}${path}`, lastModified, changeFrequency, priority, alternates: alternates(path) });
    }
  };

  for (const r of STATIC_ROUTES) add(r.path, r.priority, r.changeFrequency);
  for (const p of PROJECTS) add(`/portfolio/${p.id}`, 0.8, "monthly");
  for (const post of BLOG_POSTS) add(`/blog/${post.slug}`, 0.6, "yearly", new Date(post.date));

  return entries;
}
