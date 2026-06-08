"use client";

import { usePathname, useRouter } from "next/navigation";
import { useLocale } from "next-intl";

export default function LanguageSwitcher() {
  const pathname = usePathname();
  const router = useRouter();
  const currentLocale = useLocale();

  const switchLanguage = (newLocale: string) => {
    if (newLocale === currentLocale) return;

    // Pathname looks like '/en/about' or '/ar' or '/en'
    const segments = pathname.split("/");
    if (segments.length > 1 && (segments[1] === "en" || segments[1] === "ar")) {
      segments[1] = newLocale;
    } else {
      // Fallback
      segments.unshift("", newLocale);
    }
    
    router.push(segments.join("/"));
  };

  return (
    <div className="flex items-center gap-1 p-1 rounded-full border border-white/10 bg-black/40 backdrop-blur-md">
      <button
        onClick={() => switchLanguage("en")}
        className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
          currentLocale === "en"
            ? "bg-brand-cyan text-brand-navy shadow-[0_0_12px_#00d4ff]"
            : "text-white/60 hover:text-white"
        }`}
      >
        EN
      </button>
      <button
        onClick={() => switchLanguage("ar")}
        className={`px-3 py-1 rounded-full text-xs font-medium transition-all font-syne ${
          currentLocale === "ar"
            ? "bg-brand-cyan text-brand-navy shadow-[0_0_12px_#00d4ff]"
            : "text-white/60 hover:text-white"
        }`}
      >
        عربي
      </button>
    </div>
  );
}
