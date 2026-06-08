import type { MetadataRoute } from "next";
import { getProjects } from "@/lib/data-service";
import { BLOG_POSTS } from "@/lib/blog-data";

const baseUrl = "https://devsmartx.com";
const locales = ["en", "ar"] as const;

const STATIC_ROUTES: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
  { path: "", priority: 1.0, changeFrequency: "daily" },
  { path: "/about", priority: 0.8, changeFrequency: "weekly" },
  { path: "/services", priority: 0.9, changeFrequency: "weekly" },
  { path: "/portfolio", priority: 0.9, changeFrequency: "daily" },
  { path: "/products", priority: 0.8, changeFrequency: "weekly" },
  { path: "/clients", priority: 0.7, changeFrequency: "weekly" },
  { path: "/contact", priority: 0.6, changeFrequency: "monthly" },
  { path: "/blog", priority: 0.8, changeFrequency: "daily" },
];

function alternates(path: string) {
  return {
    languages: {
      en: `${baseUrl}/en${path}`,
      ar: `${baseUrl}/ar${path}`,
      "x-default": `${baseUrl}/en${path}`,
    },
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];

  for (const route of STATIC_ROUTES) {
    for (const locale of locales) {
      entries.push({
        url: `${baseUrl}/${locale}${route.path}`,
        lastModified: new Date(),
        changeFrequency: route.changeFrequency,
        priority: route.priority,
        alternates: alternates(route.path),
      });
    }
  }

  try {
    const projects = await getProjects();
    for (const project of projects) {
      for (const locale of locales) {
        entries.push({
          url: `${baseUrl}/${locale}/portfolio/${project.id}`,
          lastModified: new Date(),
          changeFrequency: "weekly",
          priority: 0.75,
          alternates: alternates(`/portfolio/${project.id}`),
        });
      }
    }
  } catch (error) {
    console.warn("Failed to retrieve projects list for sitemap generation.", error);
  }

  for (const post of BLOG_POSTS) {
    for (const locale of locales) {
      entries.push({
        url: `${baseUrl}/${locale}/blog/${post.slug}`,
        lastModified: new Date(post.date),
        changeFrequency: "monthly",
        priority: 0.65,
        alternates: alternates(`/blog/${post.slug}`),
      });
    }
  }

  return entries;
}

export const revalidate = 3600;
