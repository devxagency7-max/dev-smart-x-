import { setRequestLocale } from "next-intl/server";
import { Cormorant, Amiri } from "next/font/google";
import AwanExperience from "@/components/lab/AwanExperience";
import { labPiece } from "@/content/lab";
import { pageMetadata } from "@/lib/page-meta";

const serif = Cormorant({ subsets: ["latin"], variable: "--font-aw-latin", weight: ["500"], style: ["normal", "italic"], display: "swap" });
const arabic = Amiri({ subsets: ["arabic"], variable: "--font-aw-arabic", weight: ["400", "700"], display: "swap" });

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const p = labPiece("awan");
  return pageMetadata(locale, "/lab/awan", p.seoTitle, p.seoDescription);
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <div className={`${serif.variable} ${arabic.variable}`}>
      <AwanExperience />
    </div>
  );
}
