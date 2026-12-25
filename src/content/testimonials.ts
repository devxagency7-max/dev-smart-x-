// ─────────────────────────────────────────────────────────────────────────────
//  Client reviews.
//
//  Only reviews a real client actually gave, with their permission to show
//  their name. Visitors' "Leave a review" button sends the review to the team
//  on WhatsApp; once the client agrees, add it here:
//
//    {
//      id: "nahda-1",
//      author: "Name Surname",
//      role: { en: "Operations Manager", ar: "مدير العمليات" },
//      company: { en: "Company", ar: "الشركة" },
//      projectId: "nahda-beni-suef",          // optional, links to the case study
//      text: { en: "…", ar: "…" },
//      rating: 5,
//    },
//
//  While the list is empty the section shows the invitation only.
// ─────────────────────────────────────────────────────────────────────────────

import type { Bilingual } from "./site";

export interface Testimonial {
  id: string;
  author: string;
  role?: Bilingual;
  company: Bilingual;
  projectId?: string;
  text: Bilingual;
  rating?: number;
}

export const TESTIMONIALS: Testimonial[] = [];
