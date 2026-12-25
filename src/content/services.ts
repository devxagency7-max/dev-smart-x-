// ─────────────────────────────────────────────────────────────────────────────
//  What we build — six services, each one backed by work in projects.ts.
//
//  This list drives the Solutions section, the service picker in the contact
//  form and the structured data, so the three can never disagree again.
// ─────────────────────────────────────────────────────────────────────────────

import type { Bilingual } from "./site";

export interface Service {
  id: string;
  /** A lucide-react icon name. */
  icon: "Globe" | "Smartphone" | "LayoutDashboard" | "Workflow" | "FileSearch" | "ScanEye";
  title: Bilingual;
  description: Bilingual;
  features: { en: string[]; ar: string[] };
  /** Project ids that show this service in practice. */
  proof: string[];
}

export const SERVICES: Service[] = [
  {
    id: "web",
    icon: "Globe",
    title: { en: "Websites & E-commerce", ar: "مواقع ومتاجر إلكترونية" },
    description: {
      en: "Fast, bilingual websites and online stores with their own admin panel — wired to shipping, payments and instant order alerts.",
      ar: "مواقع ومتاجر سريعة بالعربي والإنجليزي، بلوحة تحكم خاصة، ومربوطة بشركات الشحن والدفع وتنبيهات الطلبات الفورية.",
    },
    features: {
      en: ["Storefront + admin panel", "Shipping & payment integrations", "Order alerts on Telegram"],
      ar: ["متجر + لوحة تحكم", "ربط بالشحن والدفع", "تنبيهات الطلبات على تليجرام"],
    },
    proof: ["545-store"],
  },
  {
    id: "mobile",
    icon: "Smartphone",
    title: { en: "Mobile Apps", ar: "تطبيقات الموبايل" },
    description: {
      en: "iOS and Android apps taken all the way to the App Store and Google Play — bookings, payments and chat included.",
      ar: "تطبيقات iOS وأندرويد بنوصلها لحد App Store وGoogle Play — بالحجز والدفع والمحادثة جوه التطبيق.",
    },
    features: {
      en: ["iOS & Android", "In-app booking & payments", "Store publishing handled"],
      ar: ["iOS وأندرويد", "حجز ودفع داخل التطبيق", "رفع على المتاجر"],
    },
    proof: ["khaleek-qoraeb"],
  },
  {
    id: "systems",
    icon: "LayoutDashboard",
    title: { en: "Business Systems & Dashboards", ar: "أنظمة إدارة ولوحات تحكم" },
    description: {
      en: "Web and mobile systems that run the day-to-day — cases, customers, stock — with clean data, roles and live reports.",
      ar: "أنظمة ويب وموبايل بتدير الشغل اليومي — حالات وعملاء ومخازن — ببيانات منظمة وصلاحيات وتقارير لحظية.",
    },
    features: {
      en: ["Roles & permissions", "Data cleanup & migration", "Live reports & analytics"],
      ar: ["صلاحيات للمستخدمين", "تنظيف ونقل البيانات", "تقارير وتحليلات لحظية"],
    },
    proof: ["nahda-beni-suef"],
  },
  {
    id: "automation",
    icon: "Workflow",
    title: { en: "AI Automation", ar: "أتمتة بالذكاء الاصطناعي" },
    description: {
      en: "Bots that take requests on Telegram or WhatsApp, read photos and invoices, check them against your records and act on them.",
      ar: "بوتات بتستقبل الطلبات على تليجرام أو واتساب، تقرا الصور والفواتير، تراجعها على بياناتك، وتنفّذ لوحدها.",
    },
    features: {
      en: ["Telegram & WhatsApp bots", "OCR for photos & invoices", "Automatic supplier orders"],
      ar: ["بوتات تليجرام وواتساب", "قراءة الصور والفواتير OCR", "طلبات تلقائية للموردين"],
    },
    proof: ["al-aqsa-automation"],
  },
  {
    id: "documents-hr",
    icon: "FileSearch",
    title: { en: "AI for Hiring & Documents", ar: "ذكاء اصطناعي للتوظيف والمستندات" },
    description: {
      en: "AI that screens CVs, interviews candidates first and books meetings — or reads contracts and exports the data you need.",
      ar: "ذكاء اصطناعي بيفرز السير الذاتية، يعمل مقابلة أولية ويحجز المواعيد — أو يقرا العقود ويطلّع البيانات اللي محتاجها.",
    },
    features: {
      en: ["CV screening & ranking", "AI pre-interviews & scheduling", "Contracts to Excel / PDF / CSV"],
      ar: ["فرز وترتيب السير الذاتية", "مقابلات أولية وحجز مواعيد", "العقود إلى Excel وPDF وCSV"],
    },
    proof: ["top-service-ai-hr", "taqa-contract-analysis"],
  },
  {
    id: "vision",
    icon: "ScanEye",
    title: { en: "Computer Vision & Safety", ar: "الرؤية بالكاميرات وأنظمة الأمان" },
    description: {
      en: "Cameras that understand what they see — safety violations, unauthorised access and suspicious activity flagged the moment they happen.",
      ar: "كاميرات بتفهم اللي بتشوفه — مخالفات السلامة والدخول غير المصرح والنشاط المريب بيتكشف في لحظتها.",
    },
    features: {
      en: ["Real-time detection", "Instant alerts", "Incident management"],
      ar: ["كشف لحظي", "تنبيهات فورية", "إدارة الحوادث"],
    },
    proof: ["taqa-safety-detection"],
  },
];
