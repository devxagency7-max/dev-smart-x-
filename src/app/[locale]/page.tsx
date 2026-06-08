import { 
  getSettings, 
  getSiteConfig, 
  getServices, 
  getProjects, 
  getTestimonials, 
  getTeam,
  getClients
} from "@/lib/data-service";
import HomeLive from "@/components/HomeLive";

export default async function Home() {
  // Parallel fetch database configs (production) or local store seeds (mock mode) — used as initial/SSR data
  const [settings, siteConfig, services, projects, testimonials, team, clients] = await Promise.all([
    getSettings(),
    getSiteConfig(),
    getServices(),
    getProjects(),
    getTestimonials(),
    getTeam(),
    getClients()
  ]);

  return (
    <HomeLive initial={{ settings, siteConfig, services, projects, testimonials, team, clients }} />
  );
}
export const revalidate = 60; // ISR cache revalidation rate (seconds)
