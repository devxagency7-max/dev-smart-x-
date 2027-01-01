import { setRequestLocale } from "next-intl/server";
import DarExperience from "@/components/lab/DarExperience";
import { labPiece } from "@/content/lab";
import { pageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const p = labPiece("dar");
  return pageMetadata(locale, "/lab/dar", p.seoTitle, p.seoDescription);
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <DarExperience />;
}
