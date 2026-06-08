import { getSettings } from "@/lib/data-service";
import type { Metadata } from "next";
import ProfileClientPage from "./ProfileClientPage";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Company Profile | DevSmartX",
    description: "Download the DevSmartX company profile. Learn about our AI capabilities, engineering team, and enterprise solutions.",
  };
}

export default async function ProfilePage() {
  const settings = await getSettings();
  return <ProfileClientPage settings={settings} />;
}
