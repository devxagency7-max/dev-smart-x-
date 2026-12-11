import { z } from "zod";

/** Shared validation schemas for public submissions and admin content. */

const trimmed = (max: number) => z.string().trim().max(max);
const optionalText = (max: number) => trimmed(max).optional().or(z.literal(""));

/** Accepts an https(?) URL or an empty string, so optional link fields stay easy to clear. */
export const optionalUrl = z
  .union([z.url(), z.literal("")])
  .optional()
  .transform((v) => v ?? "");

export const leadSchema = z.object({
  name: trimmed(120).min(2, "Name is too short"),
  email: z.email("Please enter a valid email address"),
  phone: optionalText(40),
  company: optionalText(140),
  service: optionalText(120),
  message: trimmed(4000).min(5, "Message is too short"),
  locale: z.enum(["en", "ar"]).optional(),
  /** Honeypot: real users never fill this, bots usually do. */
  website: z.literal("").optional(),
});

export type LeadInput = z.infer<typeof leadSchema>;

export const reviewSchema = z.object({
  author: trimmed(120).min(2, "Name is too short"),
  company: optionalText(140),
  text: trimmed(2000).min(10, "Please write a little more"),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  website: z.literal("").optional(),
});

export type ReviewInput = z.infer<typeof reviewSchema>;

// ── Admin-side content schemas ──────────────────────────────────────────────

export const settingsSchema = z.object({
  companyName: trimmed(140).min(1, "Company name is required"),
  tagline: optionalText(240),
  email: z.email("Contact email is not valid"),
  phone: optionalText(40),
  whatsapp: optionalText(40),
  address: optionalText(300),
  companyProfilePdfUrl: optionalUrl,
  heroTitle: z.object({ en: optionalText(400), ar: optionalText(400) }),
  heroSubtitle: z.object({ en: optionalText(900), ar: optionalText(900) }),
  statistics: z.object({
    projects: optionalText(20),
    satisfaction: optionalText(20),
    hours: optionalText(20),
    support: optionalText(20),
  }),
  socials: z.object({
    facebook: optionalUrl,
    instagram: optionalUrl,
    tiktok: optionalUrl,
    telegram: optionalUrl,
    linkedin: optionalUrl,
  }),
  socialLinks: z.object({
    linkedin: optionalUrl,
    twitter: optionalUrl,
    github: optionalUrl,
  }),
  seo: z.object({
    defaultTitle: trimmed(200).min(1, "SEO title is required"),
    defaultDescription: trimmed(400).min(1, "SEO description is required"),
    keywords: optionalText(1200),
    ogImage: optionalText(500),
  }),
});

const hexColor = z
  .string()
  .trim()
  .regex(/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Use a hex colour such as #00d4ff");

export const siteConfigSchema = z.object({
  primaryColor: hexColor,
  accentColor: hexColor,
  enableAICore: z.boolean(),
  enableTestimonials: z.boolean(),
  enableClients: z.boolean(),
  maintenanceMode: z.boolean(),
  maintenanceMessage: optionalText(400),
});

export const blogPostSchema = z.object({
  slug: trimmed(120)
    .min(3, "Slug is too short")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase words separated by dashes"),
  date: trimmed(30).min(1, "Publish date is required"),
  category: optionalText(80),
  keywords: z.array(z.string()).default([]),
  title_en: trimmed(220).min(3, "English title is required"),
  title_ar: optionalText(220),
  excerpt_en: trimmed(600).min(10, "English excerpt is required"),
  excerpt_ar: optionalText(600),
  content_en: trimmed(60000).min(50, "English content is too short"),
  content_ar: optionalText(60000),
  coverImage: optionalText(500),
  published: z.boolean().default(true),
});

export const productSchema = z.object({
  name_en: trimmed(140).min(2, "English name is required"),
  name_ar: optionalText(140),
  status: z.enum(["Live", "Beta", "Coming Soon"]),
  desc_en: trimmed(2000).min(10, "English description is required"),
  desc_ar: optionalText(2000),
  features_en: z.array(z.string()).default([]),
  features_ar: z.array(z.string()).default([]),
  tech: z.array(z.string()).default([]),
  image: optionalText(500),
  demo: optionalUrl,
  order: z.coerce.number().int().min(0).default(0),
});

/** Flattens a ZodError into `{ fieldPath: message }` for inline form errors. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const path = issue.path.join(".");
    if (!out[path]) out[path] = issue.message;
  }
  return out;
}
