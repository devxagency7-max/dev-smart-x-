import { Cpu, Wrench } from "lucide-react";

/**
 * Holding page shown to visitors while "Maintenance mode" is on in the admin
 * console. The console itself stays reachable at /admin, so the switch can
 * always be turned back off.
 */
export default function MaintenanceScreen({
  locale,
  message,
  companyName,
}: {
  locale: string;
  message?: string;
  companyName?: string;
}) {
  const isAr = locale === "ar";

  return (
    <main
      dir={isAr ? "rtl" : "ltr"}
      className="min-h-screen bg-background-dark flex flex-col items-center justify-center gap-6 px-6 text-center"
    >
      <div className="flex items-center gap-3 text-brand-cyan">
        <Cpu className="w-7 h-7" />
        <span className="font-syne font-bold text-xl tracking-wider">
          {companyName || "DevSmartX"}
        </span>
      </div>

      <div className="p-4 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-400">
        <Wrench className="w-8 h-8" />
      </div>

      <h1 className="font-syne font-extrabold text-2xl md:text-4xl text-white max-w-2xl leading-tight">
        {isAr ? "الموقع تحت الصيانة حالياً" : "We are performing maintenance"}
      </h1>

      <p className="text-white/50 text-base max-w-xl leading-relaxed font-dm-sans">
        {message ||
          (isAr
            ? "نقوم بتحديث أنظمتنا وسنعود قريباً. شكراً لصبركم."
            : "We are upgrading our systems and will be back shortly. Thank you for your patience.")}
      </p>
    </main>
  );
}
