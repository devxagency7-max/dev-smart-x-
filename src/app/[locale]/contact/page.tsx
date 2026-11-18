import { getSettings } from "@/lib/data-service";
import type { Metadata } from "next";
import ContactClientPage from "./ContactClientPage";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Contact | DevSmartX — Start Your AI Project",
    description: "Get in touch with DevSmartX. Start your AI or software project today. Based in Cairo and Beni Suef, Egypt.",
  };
}

export default async function ContactPage() {
  const settings = await getSettings();
  return <ContactClientPage settings={settings} />;
}
