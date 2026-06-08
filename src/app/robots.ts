import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/admin/*", "/dashboard/", "/dashboard/*", "/api/private", "/api/private/*"],
    },
    sitemap: "https://devsmartx.com/sitemap.xml",
    host: "https://devsmartx.com",
  };
}
