import { notFound } from "next/navigation";
import { getProjectById } from "@/lib/data-service";
import type { Metadata } from "next";
import ProjectClientContent from "@/components/ProjectClientContent";

interface ProjectPageProps {
  params: Promise<{ id: string; locale: string }>;
}

// Generate dynamic metadata for search engines
export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { id, locale } = await params;
  const project = await getProjectById(id);

  if (!project) {
    return {
      title: "Project Not Found | DevSmartX",
    };
  }

  const title = locale === "ar" ? project.title_ar : project.title_en;
  const description = locale === "ar" ? project.description_ar : project.description_en;

  return {
    title: `${title} | DevSmartX Case Study`,
    description: description.substring(0, 160),
    openGraph: {
      title: `${title} | DevSmartX`,
      description: description.substring(0, 160),
      type: "article",
      url: `https://devsmartx.com/${locale}/portfolio/${id}`,
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { id, locale } = await params;
  const project = await getProjectById(id);

  if (!project) {
    notFound();
  }

  const isAr = locale === "ar";
  const title = isAr ? project.title_ar : project.title_en;
  const description = isAr ? project.description_ar : project.description_en;

  // JSON-LD Structured Data Schema for Search Engines
  const schemaJsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "name": title,
    "description": description,
    "genre": project.category,
    "creator": {
      "@type": "Organization",
      "name": "DevSmartX",
      "url": "https://devsmartx.com"
    },
    "customer": {
      "@type": "Organization",
      "name": project.client
    },
    "temporalCoverage": project.year
  };

  return (
    <section className="relative min-h-screen pt-32 pb-24 px-6 overflow-hidden">
      {/* Dynamic structured data script injection */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaJsonLd) }}
      />

      {/* Background radial overlays */}
      <div className="absolute inset-0 digital-grid opacity-20 -z-20"></div>
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] ambient-light-cyan -z-10 opacity-30"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] ambient-light-blue -z-10 opacity-20"></div>

      <ProjectClientContent project={project} isAr={isAr} locale={locale} />
    </section>
  );
}

export const revalidate = 300; // Cache individual project deep dives
