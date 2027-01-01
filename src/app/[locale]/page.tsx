import { setRequestLocale } from "next-intl/server";
import HeroSection from "@/components/sections/HeroSection";
import AboutSection from "@/components/sections/AboutSection";
import SolutionsSection from "@/components/sections/SolutionsSection";
import LabSection from "@/components/sections/LabSection";
import ProjectsSection from "@/components/sections/ProjectsSection";
import TechStackSection from "@/components/sections/TechStackSection";
import TestimonialsSection from "@/components/sections/TestimonialsSection";
import { TESTIMONIALS } from "@/content/testimonials";
import ProfileSection from "@/components/sections/ProfileSection";
import ContactSection from "@/components/sections/ContactSection";
import ClientShowcaseSection from "@/components/sections/ClientShowcaseSection";
import PCBSeparator from "@/components/PCBSeparator";
import JourneyFilm from "@/components/JourneyFilm";
import StoryField from "@/components/StoryField";
import BuildScene3D from "@/components/BuildScene3D";
import SiteMotion from "@/components/SiteMotion";

// Fully static: every piece of content lives in src/content and is baked in
// at build time, so the home page is served as plain HTML from the edge.
export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="flex flex-col w-full relative bg-transparent">
      {/* The hero and the five acts share one particle field: a single shot
          from the opening frame to the closing one. */}
      <div className="story">
        <StoryField />
        <BuildScene3D />
        <HeroSection />
        <JourneyFilm />
      </div>

      <PCBSeparator />
      <AboutSection />
      <PCBSeparator />
      <SolutionsSection />
      <PCBSeparator />
      <LabSection />
      <PCBSeparator />
      <ProjectsSection />
      <PCBSeparator />
      <ClientShowcaseSection />
      <PCBSeparator />
      {/* Shown again as soon as a real client review lands in src/content/testimonials.ts. */}
      {TESTIMONIALS.length > 0 && (<><TestimonialsSection /><PCBSeparator /></>)}
      <TechStackSection />
      <PCBSeparator />
      <ProfileSection />
      <PCBSeparator />
      <ContactSection />

      {/* After the film: sections are placed like floors of a building. */}
      <SiteMotion />
    </div>
  );
}
