import { 
  collection, 
  getDocs, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy 
} from "firebase/firestore";
import { auth, db, isFirebaseActive } from "./firebase";

// --- MOCK SEED DATA ---
const DEFAULT_SETTINGS = {
  companyName: "DevSmartX",
  tagline: "AI That Works. Software That Scales.",
  email: "info@devsmartx.com",
  phone: "+20 110 713 0093",
  whatsapp: "201107130093",
  address: "Technology Village, Cairo — and Beni Suef, Egypt",
  companyProfilePdfUrl: "https://res.cloudinary.com/dlwqxcsle/image/upload/v1782071738/DevSmartX_Company_Profile-_u2oagx.pdf",
  socialLinks: {
    linkedin: "https://linkedin.com/company/devsmartx",
    twitter: "https://twitter.com/devsmartx",
    github: "https://github.com/devsmartx"
  },
  socials: {
    facebook:  "https://www.facebook.com/profile.php?id=61583095754836",
    instagram: "https://www.instagram.com/dev_smart_x/",
    tiktok:    "https://www.tiktok.com/@dev.x98",
    telegram:  "https://t.me/+201107130093",
    linkedin:  "https://linkedin.com/company/devsmartx",
  },
  heroTitle: {
    en: "ENGINEERING\nTHE INTELLIGENCE\nBEHIND TOMORROW'S ENTERPRISE.",
    ar: "نصمم الذكاء\nالذي يقود\nمؤسسات المستقبل."
  },
  heroSubtitle: {
    en: "DevSmartX designs and ships production-grade AI, software, and automation systems for ambitious enterprises — built for scale, precision, and lasting impact.",
    ar: "نصمم وننفذ أنظمة ذكاء اصطناعي وبرمجيات وأتمتة بمستوى إنتاجي عالٍ للمؤسسات الطموحة — مبنية لتدوم، وتتوسع، وتُحدث أثرًا حقيقيًا."
  },
  statistics: {
    projects: "25+",
    satisfaction: "98%",
    hours: "1000+",
    support: "24/7"
  },
  seo: {
    defaultTitle: "DevSmartX — شركة برمجة وذكاء اصطناعي في مصر | AI & Software Company Egypt",
    defaultDescription: "DevSmartX — شركة برمجة مصرية متخصصة في حلول الذكاء الاصطناعي، تطوير البرمجيات، وأتمتة الأعمال. Egyptian software company building AI systems, enterprise platforms, and automation solutions in Cairo and Beni Suef, Egypt.",
    keywords: "شركة برمجة مصرية, شركة ذكاء اصطناعي مصر, برمجة تطبيقات مصر, تطوير برمجيات القاهرة, ذكاء اصطناعي مصر, DevSmartX, software company Egypt, AI company Egypt, software development Egypt, Cairo software company, enterprise software Egypt, AI solutions Egypt, custom software Egypt, digital transformation Egypt, برمجة مواقع مصر, تطبيقات الذكاء الاصطناعي",
    ogImage: "/og-image.jpeg"
  }
};

const DEFAULT_SITE_CONFIG = {
  primaryColor: "#0a1628",
  accentColor: "#00d4ff",
  particleCount: 200,
  animationSpeed: 1.0,
  enableAICore: true,
  enableTestimonials: true,
  enableClients: true,
  maintenanceMode: false,
  maintenanceMessage: ""
};

const DEFAULT_SERVICES = [
  {
    id: "ai-agents",
    title_en: "AI Agents & Assistants",
    title_ar: "وكلاء الذكاء الاصطناعي",
    description_en: "Autonomous cognitive agents designed to automate complex operations and database processing.",
    description_ar: "وكلاء معرفيون مستقلون مصممون لأتمتة العمليات المعقدة ومعالجة قواعد البيانات.",
    icon: "Cpu",
    features_en: ["Natural interaction flows", "API tool-use execution", "Self-correcting workflows"],
    features_ar: ["تدفقات تفاعلية طبيعية", "تنفيذ واستدعاء واجهات البرمجة", "سير عمل ذاتي التصحيح"],
    order: 1
  },
  {
    id: "computer-vision",
    title_en: "Computer Vision Systems",
    title_ar: "أنظمة الرؤية الحاسوبية",
    description_en: "Real-time edge visual analysis, object detection, tracking, and industrial safety compliance.",
    description_ar: "تحليل بصري مباشر، رصد وتتبع الكائنات، ومراقبة معايير السلامة الصناعية.",
    icon: "Eye",
    features_en: ["Custom YOLO/TensorFlow models", "CCTV camera integrations", "Immediate alert payloads"],
    features_ar: ["نماذج YOLO/TensorFlow مخصصة", "تكامل مع كاميرات المراقبة", "إرسال تنبيهات فورية للمشغلين"],
    order: 2
  },
  {
    id: "ml-models",
    title_en: "Predictive Machine Learning",
    title_ar: "نماذج التعلم الآلي التنبؤية",
    description_en: "Custom regression, customer churn predictions, recommendation engines, and neural forecasts.",
    description_ar: "انحدار مخصص، التنبؤ بـ Customer Churn، محركات ترشيح وتوصيات، وتنبؤات عصبية.",
    icon: "BrainCircuit",
    features_en: ["Structured tabular predictions", "Hyperparameter optimization", "Deployments via FastAPI/Docker"],
    features_ar: ["تنبؤات دقيقة للبيانات المهيكلة", "تحسين المعاملات الفائقة (Hyperparameters)", "نشر النماذج عبر Docker وFastAPI"],
    order: 3
  },
  {
    id: "nlp-analytics",
    title_en: "Natural Language Processing",
    title_ar: "معالجة اللغة الطبيعية",
    description_en: "Automatic contract parsing, semantic search indexing, translation layers, and sentiment audits.",
    description_ar: "تحليل تلقائي للعقود والمستندات، فهرسة البحث الدلالي، ومراجعة وتحليل الآراء.",
    icon: "MessageSquare",
    features_en: ["PDF layout analysis", "Embedding vector indexing", "Multilingual entity extraction"],
    features_ar: ["تحليل تنسيق مستندات PDF", "فهرسة متجهات الكلمات Embeddings", "استخراج الكيانات متعدد اللغات"],
    order: 4
  },
  {
    id: "process-automation",
    title_en: "AI Automation Pipelines",
    title_ar: "أتمتة الأنظمة المتكاملة",
    description_en: "Connect legacy databases and modern API services with dynamic logic routing.",
    description_ar: "ربط قواعد البيانات القديمة وخدمات الويب الحديثة بذكاء وتحكم مرن بالبيانات.",
    icon: "GitMerge",
    features_en: ["Zapier/Make custom webhooks", "Cron data sync automation", "Error resilience loops"],
    features_ar: ["ربط custom webhooks مع Make/Zapier", "مزامنة تلقائية للبيانات المجدولة", "حلقات معالجة مرنة للأخطاء"],
    order: 5
  },
  {
    id: "enterprise-software",
    title_en: "Enterprise Cloud Platforms",
    title_ar: "الأنظمة المؤسسية السحابية",
    description_en: "High-load custom ERP engines, interactive React portals, and performance-tuned databases.",
    description_ar: "أنظمة تخطيط موارد المؤسسات ERP عالية التحمل، وبوابات React تفاعلية.",
    icon: "Server",
    features_en: ["Next.js & ASP.NET Core stack", "PostgreSQL database optimization", "Auto-scaling Docker containers"],
    features_ar: ["تقنيات Next.js و ASP.NET Core", "تحسين قواعد بيانات PostgreSQL", "نشر حاويات Docker ذاتية التوسع"],
    order: 6
  }
];

const DEFAULT_PROJECTS = [
  {
    id: "ai-contract-analysis",
    title_en: "AI Legal Contract Auditor",
    title_ar: "مدقق العقود القانونية الذكي",
    description_en: "An intelligent platform that parses complex PDFs, extracts risk factors, and flags non-standard clauses within seconds using LLMs.",
    description_ar: "منصة ذكية تقوم بتحليل مستندات PDF المعقدة، واستخراج عوامل المخاطرة، وتحديد البنود غير القياسية في ثوانٍ.",
    category: "AI Solutions",
    images: ["/portfolio/contract1.jpg", "/portfolio/contract2.jpg"],
    client: "Al-Tamimi Legal Partners",
    year: "2025",
    url: "https://legal-audit-demo.devsmartx.com",
    featured: true,
    impact_en: ["90% reduction in audit duration", "Identified 12%+ hidden risk clauses", "Zero data leaks reported"],
    impact_ar: ["تقليل وقت التدقيق بنسبة 90%", "كشف أكثر من 12% من البنود الخطرة المخفية", "لم يتم تسجيل أي تسريب للبيانات"],
    technologies: ["Next.js", "Python", "Llama-3", "LangChain", "Pinecone"]
  },
  {
    id: "ai-hr-assistant",
    title_en: "Autonomous CV Screening Engine",
    title_ar: "محرك فرز السير الذاتية الذاتي",
    description_en: "AI recruiting engine processing thousands of candidates' resumes weekly, matching skills semantically and scheduling interviews.",
    description_ar: "محرك توظيف ذكي يعالج آلاف السير الذاتية أسبوعياً، ويطابق المهارات دلالياً ويجدول المقابلات.",
    category: "Automation",
    images: ["/portfolio/hr1.jpg", "/portfolio/hr2.jpg"],
    client: "Egypt Tech Talent",
    year: "2025",
    url: "https://recruit-demo.devsmartx.com",
    featured: true,
    impact_en: ["Screened 15,000 resumes monthly", "4.8x acceleration in recruitment speed", "Improved matching precision by 35%"],
    impact_ar: ["فرز 15,000 سيرة ذاتية شهرياً", "تسريع عملية التوظيف بمقدار 4.8 ضعف", "تحسين دقة المطابقة بنسبة 35%"],
    technologies: ["React", "FastAPI", "OpenAI Embeddings", "PostgreSQL", "Docker"]
  },
  {
    id: "smart-safety-monitor",
    title_en: "Industrial Computer Vision Inspector",
    title_ar: "نظام الرؤية الحاسوبية للسلامة الصناعية",
    description_en: "Real-time edge analytics system deploying YOLO models on security cameras to monitor hard-hat and safety-vest compliance in active ports.",
    description_ar: "نظام تحليل فوري محلي يقوم بتشغيل نماذج YOLO على كاميرات المراقبة للتحقق من ارتداء الخوذ والسترات الواقية.",
    category: "AI Solutions",
    images: ["/portfolio/cv1.jpg", "/portfolio/cv2.jpg"],
    client: "Alexandria Logistics Port",
    year: "2024",
    url: "https://vision-demo.devsmartx.com",
    featured: true,
    impact_en: ["Zero major injury incidents since launch", "99.2% helmet compliance detection rate", "Average response latency < 250ms"],
    impact_ar: ["لم تسجل أي إصابة كبرى منذ التشغيل", "نسبة دقة كشف ارتداء الخوذ بلغت 99.2%", "متوسط سرعة الاستجابة أقل من 250 جزء من الثانية"],
    technologies: ["Python", "YOLOv8", "PyTorch", "WebSockets", "Docker"]
  }
];

const DEFAULT_CLIENTS = [
  { id: "c1", name: "Al-Tamimi Legal Partners", logo: "/logos/altamimi.png", active: true },
  { id: "c2", name: "Alexandria Logistics Port", logo: "/logos/alexport.png", active: true },
  { id: "c3", name: "Egypt Tech Talent", logo: "/logos/techtalent.png", active: true },
  { id: "c4", name: "Cairo FinTech Corp", logo: "/logos/cairofintech.png", active: true }
];

const DEFAULT_TESTIMONIALS = [
  {
    id: "t1",
    author: "Eng. Sherif Kamel",
    company: "Alexandria Logistics Port",
    text_en: "DevSmartX engineered our computer vision safety grid. The platform operates 24/7 without latency, dramatically reducing port risks.",
    text_ar: "قامت شركة DevSmartX بهندسة شبكة الرؤية الحاسوبية الخاصة بنا للسلامة الرقمية. النظام يعمل على مدار الساعة دون أي تأخير، مما قلل المخاطر بشكل كبير.",
    rating: 5,
    photo: "/testimonials/sherif.jpg"
  },
  {
    id: "t2",
    author: "Sarah El-Ghandour",
    company: "Al-Tamimi Legal Partners",
    text_en: "Integrating their AI Contract Auditor cut our review timelines from days to minutes. A truly game-changing enterprise engineering team.",
    text_ar: "أدى دمج نظام تدقيق العقود بالذكاء الاصطناعي إلى تقليص الوقت المستغرق للمراجعة من أيام إلى دقائق. فريق هندسي مؤسسي متميز فعلاً.",
    rating: 5,
    photo: "/testimonials/sarah.jpg"
  }
];

const DEFAULT_TEAM: any[] = [];

// --- LOCAL STORAGE PERSISTENCE ENGINE FOR MOCK MODE ---
const getStorageItem = (key: string, fallback: any) => {
  if (typeof window === "undefined") return fallback;
  try {
    const item = window.localStorage.getItem(`devsmartx_${key}`);
    return item ? JSON.parse(item) : fallback;
  } catch (error) {
    return fallback;
  }
};

const setStorageItem = (key: string, value: any) => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(`devsmartx_${key}`, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent("mock-data-update", { detail: { key } }));
  } catch (error) {
    console.error(`Error saving localStorage key: ${key}`, error);
  }
};

const initLocalStorageSeeds = () => {
  if (typeof window === "undefined") return;
  if (!window.localStorage.getItem("devsmartx_seeded_v2")) {
    window.localStorage.removeItem("devsmartx_seeded");
    setStorageItem("settings", DEFAULT_SETTINGS);
    setStorageItem("site_config", DEFAULT_SITE_CONFIG);
    setStorageItem("services", DEFAULT_SERVICES);
    setStorageItem("projects", DEFAULT_PROJECTS);
    setStorageItem("clients", DEFAULT_CLIENTS);
    setStorageItem("testimonials", DEFAULT_TESTIMONIALS);
    setStorageItem("team", DEFAULT_TEAM);
    setStorageItem("leads", []);
    window.localStorage.setItem("devsmartx_seeded_v2", "true");
  }
};

if (typeof window !== "undefined") {
  initLocalStorageSeeds();
}

// --- UNIFIED API SERVICE ---

const withDocId = (snapshotDoc: any) => ({
  ...snapshotDoc.data(),
  id: snapshotDoc.id,
});

const normalizeProject = (project: any) => {
  const image = project.image || project.images?.[0] || "";
  return {
    ...project,
    image,
    images: Array.isArray(project.images) && project.images.length
      ? project.images
      : image
        ? [image]
        : [],
  };
};

const seedCollectionIfAdmin = async <T extends { id: string }>(collectionName: string, defaults: T[]) => {
  if (!auth?.currentUser) return defaults;

  await Promise.all(
    defaults.map(item => setDoc(doc(db, collectionName, item.id), item))
  );
  return defaults;
};

export const getSettings = async (): Promise<typeof DEFAULT_SETTINGS> => {
  if (isFirebaseActive) {
    try {
      const docRef = doc(db, "settings", "global");
      const snap = await getDoc(docRef);
      if (snap.exists()) return { ...DEFAULT_SETTINGS, ...snap.data() } as any;
      
      if (auth?.currentUser) {
        await setDoc(docRef, DEFAULT_SETTINGS);
      }
      return DEFAULT_SETTINGS;
    } catch (e) {
      console.error("Firestore settings error, using fallback", e);
    }
  }
  return getStorageItem("settings", DEFAULT_SETTINGS);
};

export const updateSettings = async (data: Partial<typeof DEFAULT_SETTINGS>) => {
  const current = await getSettings();
  const updated = { ...current, ...data };
  if (isFirebaseActive) {
    await setDoc(doc(db, "settings", "global"), updated);
  } else {
    setStorageItem("settings", updated);
  }
  return updated;
};

export const getSiteConfig = async (): Promise<typeof DEFAULT_SITE_CONFIG> => {
  if (isFirebaseActive) {
    try {
      const docRef = doc(db, "site_config", "global");
      const snap = await getDoc(docRef);
      if (snap.exists()) return snap.data() as any;
      if (auth?.currentUser) {
        await setDoc(docRef, DEFAULT_SITE_CONFIG);
      }
      return DEFAULT_SITE_CONFIG;
    } catch (e) {
      console.error("Firestore config error, using fallback", e);
    }
  }
  return getStorageItem("site_config", DEFAULT_SITE_CONFIG);
};

export const updateSiteConfig = async (data: Partial<typeof DEFAULT_SITE_CONFIG>) => {
  const current = await getSiteConfig();
  const updated = { ...current, ...data };
  if (isFirebaseActive) {
    await setDoc(doc(db, "site_config", "global"), updated);
  } else {
    setStorageItem("site_config", updated);
  }
  return updated;
};

export const getServices = async (): Promise<typeof DEFAULT_SERVICES> => {
  if (isFirebaseActive) {
    try {
      const snap = await getDocs(query(collection(db, "services"), orderBy("order")));
      const list = snap.docs.map(withDocId) as any;
      return list.length ? list : await seedCollectionIfAdmin("services", DEFAULT_SERVICES);
    } catch (e) {
      console.error("Firestore services error, using fallback", e);
    }
  }
  return getStorageItem("services", DEFAULT_SERVICES);
};

export const saveService = async (id: string, data: any) => {
  if (isFirebaseActive) {
    await setDoc(doc(db, "services", id), data, { merge: true });
  } else {
    const list = getStorageItem("services", DEFAULT_SERVICES);
    const index = list.findIndex((item: any) => item.id === id);
    if (index !== -1) {
      list[index] = { ...list[index], ...data };
    } else {
      list.push({ id, ...data });
    }
    setStorageItem("services", list);
  }
};

export const deleteService = async (id: string) => {
  if (isFirebaseActive) {
    await deleteDoc(doc(db, "services", id));
  } else {
    const list = getStorageItem("services", DEFAULT_SERVICES);
    const filtered = list.filter((item: any) => item.id !== id);
    setStorageItem("services", filtered);
  }
};

export const getProjects = async (): Promise<typeof DEFAULT_PROJECTS> => {
  if (isFirebaseActive) {
    try {
      const snap = await getDocs(collection(db, "projects"));
      const list = snap.docs.map(d => normalizeProject(withDocId(d))) as any;
      return list.length ? list : await seedCollectionIfAdmin("projects", DEFAULT_PROJECTS.map(normalizeProject));
    } catch (e) {
      console.error("Firestore projects error, using fallback", e);
    }
  }
  return getStorageItem("projects", DEFAULT_PROJECTS);
};

export const getProjectById = async (id: string): Promise<typeof DEFAULT_PROJECTS[0] | null> => {
  if (isFirebaseActive) {
    try {
      const snap = await getDoc(doc(db, "projects", id));
      if (snap.exists()) return normalizeProject(withDocId(snap)) as any;
    } catch (e) {
      console.error(`Firestore project details query failed for: ${id}`, e);
    }
  }
  const projects = getStorageItem("projects", DEFAULT_PROJECTS);
  return projects.find((p: any) => p.id === id) || null;
};

export const saveProject = async (id: string, data: any) => {
  const project = normalizeProject({ ...data, id });
  if (isFirebaseActive) {
    await setDoc(doc(db, "projects", id), project, { merge: true });
  } else {
    const list = getStorageItem("projects", DEFAULT_PROJECTS);
    const index = list.findIndex((item: any) => item.id === id);
    if (index !== -1) {
      list[index] = { ...list[index], ...project };
    } else {
      list.push(project);
    }
    setStorageItem("projects", list);
  }
};

export const deleteProject = async (id: string) => {
  if (isFirebaseActive) {
    await deleteDoc(doc(db, "projects", id));
  } else {
    const list = getStorageItem("projects", DEFAULT_PROJECTS);
    const filtered = list.filter((item: any) => item.id !== id);
    setStorageItem("projects", filtered);
  }
};

export const getClients = async (): Promise<typeof DEFAULT_CLIENTS> => {
  if (isFirebaseActive) {
    try {
      const snap = await getDocs(collection(db, "clients"));
      const list = snap.docs.map(withDocId) as any;
      return list.length ? list : await seedCollectionIfAdmin("clients", DEFAULT_CLIENTS);
    } catch (e) {
      console.error("Firestore clients error, using fallback", e);
    }
  }
  return getStorageItem("clients", DEFAULT_CLIENTS);
};

export const saveClient = async (id: string, data: any) => {
  if (isFirebaseActive) {
    await setDoc(doc(db, "clients", id), data, { merge: true });
  } else {
    const list = getStorageItem("clients", DEFAULT_CLIENTS);
    const index = list.findIndex((item: any) => item.id === id);
    if (index !== -1) {
      list[index] = { ...list[index], ...data };
    } else {
      list.push({ id, ...data });
    }
    setStorageItem("clients", list);
  }
};

export const deleteClient = async (id: string) => {
  if (isFirebaseActive) {
    await deleteDoc(doc(db, "clients", id));
  } else {
    const list = getStorageItem("clients", DEFAULT_CLIENTS);
    const filtered = list.filter((item: any) => item.id !== id);
    setStorageItem("clients", filtered);
  }
};

export const getTestimonials = async (): Promise<typeof DEFAULT_TESTIMONIALS> => {
  if (isFirebaseActive) {
    try {
      const snap = await getDocs(collection(db, "testimonials"));
      const list = snap.docs.map(withDocId) as any;
      return list;
    } catch (e) {
      console.error("Firestore testimonials error, using fallback", e);
    }
  }
  return getStorageItem("testimonials", DEFAULT_TESTIMONIALS);
};

/**
 * Submits a public review.
 *
 * Goes through /api/reviews rather than writing to Firestore from the browser:
 * the route validates the payload, rate limits by IP, forces `approved: false`,
 * and raises the admin notification server-side. Firestore rules now reject
 * direct client creates, so this is the only path in.
 */
export const createTestimonial = async (data: {
  author: string;
  company?: string;
  text: string;
  rating?: number;
}) => {
  if (isFirebaseActive) {
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, website: "" }),
    });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new SubmissionError(payload.error || "Could not submit your review.", payload.fields);
    }
    return payload;
  }

  const id = `rev_${Date.now()}`;
  const entry = {
    id,
    author: data.author,
    company: data.company || "",
    text_en: data.text,
    text_ar: data.text,
    rating: data.rating ?? 5,
    photo: "",
    approved: false,
  };
  const list = getStorageItem("testimonials", DEFAULT_TESTIMONIALS);
  list.push(entry);
  setStorageItem("testimonials", list);
  return entry;
};

export const saveTestimonial = async (id: string, data: any) => {
  if (isFirebaseActive) {
    await setDoc(doc(db, "testimonials", id), data, { merge: true });
  } else {
    const list = getStorageItem("testimonials", DEFAULT_TESTIMONIALS);
    const index = list.findIndex((item: any) => item.id === id);
    if (index !== -1) {
      list[index] = { ...list[index], ...data };
    } else {
      list.push({ id, ...data });
    }
    setStorageItem("testimonials", list);
  }
};

export const deleteTestimonial = async (id: string) => {
  if (isFirebaseActive) {
    await deleteDoc(doc(db, "testimonials", id));
  } else {
    const list = getStorageItem("testimonials", DEFAULT_TESTIMONIALS);
    const filtered = list.filter((item: any) => item.id !== id);
    setStorageItem("testimonials", filtered);
  }
};

export const getTeam = async (): Promise<typeof DEFAULT_TEAM> => {
  if (isFirebaseActive) {
    try {
      const snap = await getDocs(query(collection(db, "team"), orderBy("order")));
      const list = snap.docs.map(withDocId) as any;
      return list;
    } catch (e) {
      console.error("Firestore team error, using fallback", e);
    }
  }
  return getStorageItem("team", DEFAULT_TEAM);
};

export const saveTeam = async (id: string, data: any) => {
  if (isFirebaseActive) {
    await setDoc(doc(db, "team", id), data, { merge: true });
  } else {
    const list = getStorageItem("team", DEFAULT_TEAM);
    const index = list.findIndex((item: any) => item.id === id);
    if (index !== -1) {
      list[index] = { ...list[index], ...data };
    } else {
      list.push({ id, ...data });
    }
    setStorageItem("team", list);
  }
};

export const deleteTeam = async (id: string) => {
  if (isFirebaseActive) {
    await deleteDoc(doc(db, "team", id));
  } else {
    const list = getStorageItem("team", DEFAULT_TEAM);
    const filtered = list.filter((item: any) => item.id !== id);
    setStorageItem("team", filtered);
  }
};

export const getLeads = async (): Promise<any[]> => {
  if (isFirebaseActive) {
    try {
      const snap = await getDocs(query(collection(db, "leads"), orderBy("createdAt", "desc")));
      return snap.docs.map(withDocId);
    } catch (e) {
      console.error("Firestore leads error, using fallback", e);
    }
  }
  return getStorageItem("leads", []);
};

/** Thrown by the public submission helpers so forms can show field-level errors. */
export class SubmissionError extends Error {
  fields?: Record<string, string>;
  constructor(message: string, fields?: Record<string, string>) {
    super(message);
    this.name = "SubmissionError";
    this.fields = fields;
  }
}

/**
 * Submits the contact form.
 *
 * Goes through /api/leads so the payload is validated and rate limited, and so
 * the admin push notification is raised server-side. Firestore rules reject
 * direct client creates on `leads`.
 */
export const createLead = async (data: Record<string, any>) => {
  if (isFirebaseActive) {
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ website: "", ...data }),
    });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new SubmissionError(payload.error || "Could not send your message.", payload.fields);
    }
    return payload;
  }

  const lead = {
    ...data,
    id: `lead_${Date.now()}`,
    status: "new",
    notes: "",
    createdAt: new Date().toISOString(),
    read: false,
  };
  const list = getStorageItem("leads", []);
  list.unshift(lead);
  setStorageItem("leads", list);
  return lead;
};

/** Lead pipeline stages, in order. */
export const LEAD_STATUSES = ["new", "contacted", "quoted", "won", "lost"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

const patchMockLead = (id: string, patch: Record<string, any>) => {
  const list = getStorageItem("leads", []);
  const index = list.findIndex((item: any) => item.id === id);
  if (index !== -1) {
    list[index] = { ...list[index], ...patch };
    setStorageItem("leads", list);
  }
};

/** Applies a partial update to one lead (read flag, pipeline status, notes). */
export const updateLead = async (id: string, patch: Record<string, any>) => {
  if (isFirebaseActive) {
    await updateDoc(doc(db, "leads", id), patch);
  } else {
    patchMockLead(id, patch);
  }
};

export const markLeadAsRead = async (id: string) => updateLead(id, { read: true });

export const setLeadRead = async (id: string, read: boolean) => updateLead(id, { read });

export const setLeadStatus = async (id: string, status: LeadStatus) =>
  updateLead(id, { status, read: true });

export const setLeadNotes = async (id: string, notes: string) => updateLead(id, { notes });

export const deleteLead = async (id: string) => {
  if (isFirebaseActive) {
    await deleteDoc(doc(db, "leads", id));
  } else {
    setStorageItem("leads", getStorageItem("leads", []).filter((l: any) => l.id !== id));
  }
};

/** Marks every currently-unread lead as read in one pass. */
export const markAllLeadsRead = async (leads: any[]) => {
  const unread = leads.filter((l) => !l.read);
  await Promise.all(unread.map((l) => updateLead(l.id, { read: true })));
  return unread.length;
};
