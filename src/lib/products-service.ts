import { collection, deleteDoc, doc, getDocs, orderBy, query, setDoc } from "firebase/firestore";
import { db, isFirebaseActive } from "./firebase";

export type Product = {
  id: string;
  name_en: string;
  name_ar: string;
  status: "Live" | "Beta" | "Coming Soon";
  desc_en: string;
  desc_ar: string;
  features_en: string[];
  features_ar: string[];
  tech: string[];
  image: string;
  demo: string;
  /** Tailwind gradient classes used for the card wash on the public page. */
  color: string;
  order: number;
};

/**
 * Seed data: these are the products that used to be hard-coded in
 * app/[locale]/products/page.tsx. They now live in Firestore and stay here only
 * as the first-run seed / offline fallback.
 */
export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: "contractai",
    name_en: "ContractAI",
    name_ar: "ContractAI",
    status: "Live",
    desc_en:
      "Intelligent legal contract analysis platform powered by LLMs. Upload any PDF contract and get instant risk analysis, clause extraction, and compliance flags within seconds.",
    desc_ar:
      "منصة تحليل العقود القانونية الذكية المدعومة بنماذج اللغة الكبيرة. قم بتحميل أي عقد PDF واحصل على تحليل فوري للمخاطر واستخراج البنود وتنبيهات الامتثال في ثوانٍ.",
    features_en: [
      "PDF & Word document parsing",
      "Risk clause detection",
      "Multi-language support (AR/EN)",
      "Exportable reports",
      "Secure cloud storage",
    ],
    features_ar: [
      "تحليل مستندات PDF وWord",
      "كشف البنود الخطرة",
      "دعم اللغات (عربي/إنجليزي)",
      "تقارير قابلة للتصدير",
      "تخزين سحابي آمن",
    ],
    image: "/products/contractai.jpg",
    demo: "https://contractai.devsmartx.com",
    tech: ["Next.js", "Python", "LangChain", "Llama-3", "Pinecone"],
    color: "from-blue-600/20 to-cyan-500/10",
    order: 1,
  },
  {
    id: "visionguard",
    name_en: "VisionGuard",
    name_ar: "VisionGuard",
    status: "Live",
    desc_en:
      "Real-time computer vision safety monitoring for industrial environments. Detect PPE violations, unauthorized access, and safety incidents automatically via CCTV cameras.",
    desc_ar:
      "مراقبة السلامة بالرؤية الحاسوبية في الوقت الفعلي للبيئات الصناعية. اكتشف مخالفات معدات الحماية والدخول غير المصرح به وحوادث السلامة تلقائياً عبر كاميرات المراقبة.",
    features_en: [
      "YOLOv8 PPE detection",
      "Real-time alerts",
      "Dashboard analytics",
      "Multi-camera support",
      "< 250ms latency",
    ],
    features_ar: [
      "كشف معدات الحماية بـ YOLOv8",
      "تنبيهات فورية",
      "لوحة تحليلات",
      "دعم كاميرات متعددة",
      "زمن استجابة أقل من 250 مللي ثانية",
    ],
    image: "/products/visionguard.jpg",
    demo: "https://visionguard.devsmartx.com",
    tech: ["Python", "YOLOv8", "PyTorch", "WebSockets", "Docker"],
    color: "from-purple-600/20 to-blue-500/10",
    order: 2,
  },
  {
    id: "recruitx",
    name_en: "RecruitX",
    name_ar: "RecruitX",
    status: "Beta",
    desc_en:
      "AI-powered CV screening and candidate matching engine. Process thousands of resumes, match skills semantically, and schedule interviews automatically.",
    desc_ar:
      "محرك فرز السير الذاتية ومطابقة المرشحين بالذكاء الاصطناعي. معالجة آلاف السير الذاتية ومطابقة المهارات دلالياً وجدولة المقابلات تلقائياً.",
    features_en: [
      "Semantic skill matching",
      "Bulk CV processing",
      "ATS integration",
      "Interview scheduling",
      "Bias-free ranking",
    ],
    features_ar: [
      "مطابقة دلالية للمهارات",
      "معالجة جماعية للسير الذاتية",
      "تكامل مع أنظمة التتبع",
      "جدولة المقابلات",
      "تصنيف خالٍ من التحيز",
    ],
    image: "/products/recruitx.jpg",
    demo: "https://recruitx.devsmartx.com",
    tech: ["React", "FastAPI", "OpenAI Embeddings", "PostgreSQL"],
    color: "from-emerald-600/20 to-teal-500/10",
    order: 3,
  },
  {
    id: "erpcorex",
    name_en: "ERPCoreX",
    name_ar: "ERPCoreX",
    status: "Coming Soon",
    desc_en:
      "Next-generation cloud ERP platform built for Middle Eastern enterprises. Full Arabic RTL support, multi-currency, and AI-driven forecasting built-in from day one.",
    desc_ar:
      "منصة ERP سحابية من الجيل التالي مبنية للمؤسسات في الشرق الأوسط. دعم كامل للعربية RTL، وعملات متعددة، وتنبؤ مدعوم بالذكاء الاصطناعي من اليوم الأول.",
    features_en: [
      "Full Arabic RTL support",
      "Multi-currency & VAT",
      "AI demand forecasting",
      "Custom module builder",
      "Cloud-native auto-scaling",
    ],
    features_ar: [
      "دعم كامل للعربية RTL",
      "عملات متعددة وضريبة القيمة المضافة",
      "تنبؤ بالطلب بالذكاء الاصطناعي",
      "منشئ وحدات مخصص",
      "توسع تلقائي سحابي",
    ],
    image: "/products/erpcorex.jpg",
    demo: "",
    tech: ["ASP.NET Core", "React", "PostgreSQL", "Azure", "Docker"],
    color: "from-orange-600/20 to-amber-500/10",
    order: 4,
  },
];

const MOCK_KEY = "devsmartx_products";

function readMock(): Product[] {
  if (typeof window === "undefined") return DEFAULT_PRODUCTS;
  try {
    const stored = window.localStorage.getItem(MOCK_KEY);
    return stored ? JSON.parse(stored) : DEFAULT_PRODUCTS;
  } catch {
    return DEFAULT_PRODUCTS;
  }
}

function writeMock(list: Product[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(MOCK_KEY, JSON.stringify(list));
  window.dispatchEvent(new CustomEvent("mock-data-update", { detail: { key: "products" } }));
}

export async function getProducts(): Promise<Product[]> {
  if (isFirebaseActive) {
    try {
      const snap = await getDocs(query(collection(db, "products"), orderBy("order")));
      const list = snap.docs.map((d) => ({ ...(d.data() as Product), id: d.id }));
      if (list.length) return list;
    } catch (e) {
      console.error("Firestore products error, using fallback", e);
    }
    // Empty collection: fall back to the seed so the public page is never blank.
    return DEFAULT_PRODUCTS;
  }
  return readMock();
}

export async function saveProduct(id: string, data: Partial<Product>): Promise<void> {
  if (isFirebaseActive) {
    await setDoc(doc(db, "products", id), { ...data, id }, { merge: true });
    return;
  }
  const list = readMock();
  const index = list.findIndex((p) => p.id === id);
  if (index !== -1) list[index] = { ...list[index], ...data, id } as Product;
  else list.push({ ...(data as Product), id });
  writeMock(list);
}

export async function deleteProduct(id: string): Promise<void> {
  if (isFirebaseActive) {
    await deleteDoc(doc(db, "products", id));
    return;
  }
  writeMock(readMock().filter((p) => p.id !== id));
}
