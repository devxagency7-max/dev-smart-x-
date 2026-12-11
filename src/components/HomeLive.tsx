"use client";

import { useRealtimeCollection, useRealtimeDoc } from "@/lib/useRealtimeCollection";
import HeroSection from "@/components/sections/HeroSection";
import AboutSection from "@/components/sections/AboutSection";
import SolutionsSection from "@/components/sections/SolutionsSection";
import ProjectsSection from "@/components/sections/ProjectsSection";
import TechStackSection from "@/components/sections/TechStackSection";
import TestimonialsSection from "@/components/sections/TestimonialsSection";
import ProfileSection from "@/components/sections/ProfileSection";
import ContactSection from "@/components/sections/ContactSection";
import ClientShowcaseSection from "@/components/sections/ClientShowcaseSection";
import PCBSeparator from "@/components/PCBSeparator";
import JourneyFilm from "@/components/JourneyFilm";

interface HomeLiveProps {
  initial: {
    settings: any;
    siteConfig: any;
    services: any[];
    projects: any[];
    testimonials: any[];
    team: any[];
    clients: any[];
  };
}

export default function HomeLive({ initial }: HomeLiveProps) {
  const settings = useRealtimeDoc("settings", "global", initial.settings);
  const siteConfig = useRealtimeDoc("site_config", "global", initial.siteConfig);
  const services = useRealtimeCollection("services", initial.services);
  const projects = useRealtimeCollection("projects", initial.projects);
  const testimonials = useRealtimeCollection("testimonials", initial.testimonials);
  const team = useRealtimeCollection("team", initial.team);
  const clients = useRealtimeCollection("clients", initial.clients);

  return (
    <div className="flex flex-col w-full relative bg-transparent">
      <HeroSection settings={settings} siteConfig={siteConfig} />

      <JourneyFilm />

      <PCBSeparator />

      <AboutSection settings={settings} team={team} />

      <PCBSeparator />

      <SolutionsSection services={services} />

      <PCBSeparator />

      <ProjectsSection projects={projects} />

      <PCBSeparator />

      <TechStackSection />

      <PCBSeparator />

      {siteConfig.enableClients !== false && <ClientShowcaseSection clients={clients} />}

      {siteConfig.enableTestimonials && (
        <>
          <PCBSeparator />
          <TestimonialsSection testimonials={testimonials.filter((t: any) => t.approved !== false)} />
        </>
      )}

      <PCBSeparator />

      <ProfileSection settings={settings} />

      <PCBSeparator />

      <ContactSection settings={settings} />
    </div>
  );
}
