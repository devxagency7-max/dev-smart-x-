/**
 * DevSmartX Firebase Seed Script
 * Run: node scripts/seed-firebase.mjs
 *
 * Seeds all Firestore collections with the default mock data.
 * Set the FIREBASE_* env vars or create a .env.local before running.
 */

import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc, collection, getDocs } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDCjnTqWGJHPoCXlUDUFozqVR5htmuxTBw",
  authDomain: "devsmartx-e5fb6.firebaseapp.com",
  projectId: "devsmartx-e5fb6",
  storageBucket: "devsmartx-e5fb6.firebasestorage.app",
  messagingSenderId: "716155488623",
  appId: "1:716155488623:web:f359a14ec4dad69568409a",
  measurementId: "G-P3DKHVQ8G5"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// ─── SEED DATA ──────────────────────────────────────────────────────────────

const settings = {
  companyName: "DevSmartX",
  tagline: "AI That Works. Software That Scales.",
  email: "info@devsmartx.com",
  phone: "+20 110 713 0093",
  whatsapp: "201107130093",
  address: "Building 42, Technology Village, Cairo, Egypt",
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
    en: "WE BUILD\nINTELLIGENT\nBUSINESS SYSTEMS.",
    ar: "نحن نهندس\nالأنظمة الذكية\nلإدارة الأعمال."
  },
  heroSubtitle: {
    en: "AI. Software. Automation. Engineered for exponential growth and digital evolution.",
    ar: "ذكاء اصطناعي. برمجيات متطورة. أتمتة الأنظمة. مصممة لدفع عجلة النمو الهائل والتحول الرقمي."
  },
  statistics: {
    projects: "25+",
    satisfaction: "98%",
    hours: "1000+",
    support: "24/7"
  },
  seo: {
    defaultTitle: "DevSmartX — Intelligent AI & Software Engineering",
    defaultDescription: "High-end AI solutions, enterprise software engineering, and robotic automation based in Cairo, Egypt.",
    ogImage: "/og-image.jpg"
  }
};

const site_config = {
  primaryColor: "#0a1628",
  accentColor: "#1DAEFF",
  particleCount: 200,
  animationSpeed: 1.0,
  enableAICore: true,
  enableTestimonials: true,
  enableClients: true,
  maintenanceMode: false
};

const services = [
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
    description_en: "Real-time video analysis, object detection, and quality control systems.",
    description_ar: "تحليل الفيديو في الوقت الفعلي وكشف الأجسام وأنظمة ضبط الجودة.",
    icon: "Eye",
    features_en: ["Real-time object detection", "Facial recognition engines", "Industrial defect scanning"],
    features_ar: ["كشف الأجسام في الوقت الحقيقي", "محركات التعرف على الوجوه", "فحص عيوب الإنتاج"],
    order: 2
  },
  {
    id: "machine-learning",
    title_en: "Predictive Machine Learning",
    title_ar: "التعلم الآلي التنبؤي",
    description_en: "Custom ML pipelines for forecasting, churn prediction, pricing engines.",
    description_ar: "خطوط بيانات تعلم آلي للتنبؤ واستيعاب معدلات التراجع ومحركات التسعير.",
    icon: "TrendingUp",
    features_en: ["Business forecasting models", "Behavioral analytics", "Automated retraining"],
    features_ar: ["نماذج توقعات الأعمال", "تحليلات سلوكية", "إعادة تدريب آلية"],
    order: 3
  },
  {
    id: "nlp",
    title_en: "Natural Language Processing",
    title_ar: "معالجة اللغة الطبيعية",
    description_en: "Advanced NLP solutions for chatbots, document analysis and contract auditing.",
    description_ar: "حلول متقدمة للغة الطبيعية: روبوتات دردشة، تحليل وثائق، تدقيق عقود.",
    icon: "MessageSquare",
    features_en: ["Multilingual chatbots", "Document intelligence", "Sentiment analysis"],
    features_ar: ["روبوتات دردشة متعددة اللغات", "استخبارات الوثائق", "تحليل المشاعر"],
    order: 4
  },
  {
    id: "automation",
    title_en: "AI Automation Pipelines",
    title_ar: "خطوط أتمتة الذكاء الاصطناعي",
    description_en: "End-to-end automation of business workflows eliminating manual bottlenecks.",
    description_ar: "أتمتة شاملة لسير العمل التجاري والقضاء على الاختناقات اليدوية.",
    icon: "Workflow",
    features_en: ["Zero-touch batch processing", "System integration bridges", "Smart scheduling"],
    features_ar: ["معالجة دُفعية بلا تدخل بشري", "جسور تكامل الأنظمة", "جدولة ذكية"],
    order: 5
  },
  {
    id: "enterprise",
    title_en: "Enterprise Cloud Platforms",
    title_ar: "منصات سحابية مؤسسية",
    description_en: "Scalable enterprise applications, ERP systems, and CRM platforms.",
    description_ar: "تطبيقات مؤسسية قابلة للتوسع وأنظمة ERP ومنصات CRM.",
    icon: "Cloud",
    features_en: ["Microservices architecture", "Multi-tenant SaaS", "BI & reporting dashboards"],
    features_ar: ["هندسة الخدمات المصغرة", "SaaS متعدد المستأجرين", "لوحات تحليل البيانات"],
    order: 6
  }
];

const clients = [
  { id: "c1", name: "Al-Tamimi Legal Partners", logo: "", active: true },
  { id: "c2", name: "Alexandria Logistics Port", logo: "", active: true },
  { id: "c3", name: "Egypt Tech Talent", logo: "", active: true },
  { id: "c4", name: "Cairo FinTech Corp", logo: "", active: true }
];

const testimonials = [
  {
    id: "t1",
    author: "Eng. Sherif Kamel",
    company: "Alexandria Logistics Port",
    text_en: "DevSmartX engineered our computer vision safety grid. The platform operates 24/7 without latency, dramatically reducing port risks.",
    text_ar: "قامت شركة DevSmartX بهندسة شبكة الرؤية الحاسوبية الخاصة بنا للسلامة الرقمية. النظام يعمل على مدار الساعة دون أي تأخير، مما قلل المخاطر بشكل كبير.",
    rating: 5,
    photo: ""
  },
  {
    id: "t2",
    author: "Sarah El-Ghandour",
    company: "Al-Tamimi Legal Partners",
    text_en: "Integrating their AI Contract Auditor cut our review timelines from days to minutes. A truly game-changing enterprise engineering team.",
    text_ar: "أدى دمج نظام تدقيق العقود بالذكاء الاصطناعي إلى تقليص الوقت المستغرق للمراجعة من أيام إلى دقائق. فريق هندسي مؤسسي متميز فعلاً.",
    rating: 5,
    photo: ""
  }
];

const team = [
  { id: "m1", name_en: "Dr. Tarek Hegazi", name_ar: "د. طارق حجازي", role_en: "Founder & Chief AI Officer", role_ar: "المؤسس ورئيس قطاع الذكاء الاصطناعي", photo: "", linkedin: "https://linkedin.com", order: 1 },
  { id: "m2", name_en: "Eng. Amgad Mansour", name_ar: "م. أمجد منصور", role_en: "Lead Software Architect", role_ar: "كبير مهندسي البرمجيات", photo: "", linkedin: "https://linkedin.com", order: 2 }
];

const projects = [
  {
    id: "portguard-ai",
    title_en: "PortGuard AI Vision",
    title_ar: "بورت جارد - الرؤية الذكية",
    description_en: "Real-time computer vision safety monitoring platform for Alexandria Port.",
    description_ar: "منصة مراقبة سلامة بالرؤية الحاسوبية الفورية لميناء الإسكندرية.",
    client: "Alexandria Logistics Port",
    category: "AI Solutions",
    technologies: ["Python", "YOLOv8", "RTSP", "FastAPI", "React"],
    year: 2024,
    url: "",
    image: "",
    images: []
  },
  {
    id: "lexai-contract",
    title_en: "LexAI Contract Auditor",
    title_ar: "ليكس-أي - مدقق العقود",
    description_en: "AI-powered legal contract review platform reducing audit time by 85%.",
    description_ar: "منصة مدعومة بالذكاء الاصطناعي لمراجعة العقود القانونية تقلل وقت التدقيق بنسبة 85%.",
    client: "Al-Tamimi Legal Partners",
    category: "AI Solutions",
    technologies: ["LangChain", "GPT-4", "Next.js", "PostgreSQL", "Docker"],
    year: 2024,
    url: "",
    image: "",
    images: []
  }
];

// ─── SEED FUNCTION ──────────────────────────────────────────────────────────

async function seedCollection(collectionName, items, isDoc = false, docId = null) {
  console.log(`\n📦 Seeding ${collectionName}...`);
  
  if (isDoc && docId) {
    await setDoc(doc(db, collectionName, docId), items);
    console.log(`  ✅ Set ${collectionName}/${docId}`);
    return;
  }

  for (const item of items) {
    await setDoc(doc(db, collectionName, item.id), item);
    console.log(`  ✅ Set ${collectionName}/${item.id}`);
  }
}

async function main() {
  console.log("🚀 DevSmartX Firebase Seed Script");
  console.log(`📡 Project: ${firebaseConfig.projectId}`);
  console.log("─".repeat(50));

  try {
    await seedCollection("settings", settings, true, "global");
    await seedCollection("site_config", site_config, true, "global");
    await seedCollection("services", services);
    await seedCollection("clients", clients);
    await seedCollection("testimonials", testimonials);
    await seedCollection("team", team);
    await seedCollection("projects", projects);

    console.log("\n✅ All collections seeded successfully!");
    console.log("🔗 Visit Firestore Console:");
    console.log(`   https://console.firebase.google.com/project/${firebaseConfig.projectId}/firestore`);
    console.log("\n⚠️  Remember to set Firestore Security Rules — see firestore.rules file");
  } catch (error) {
    console.error("\n❌ Seed failed:", error.message);
    console.error("💡 Tip: Make sure Firestore rules allow writes, or run as authenticated admin.");
    process.exit(1);
  }

  process.exit(0);
}

main();
