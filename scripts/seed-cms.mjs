/**
 * Seeds the collections introduced by the admin rebuild.
 *
 *   node scripts/seed-cms.mjs
 *
 * Migrates the articles that were hard-coded in src/lib/blog-data.ts and the
 * products that were hard-coded in the products page into Firestore, so both
 * become editable from the console. Existing documents are left alone, so the
 * script is safe to re-run.
 *
 * Writes through the Admin SDK, which bypasses security rules.
 */
import { readFileSync } from "node:fs";
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { normalizePrivateKey } from "./lib/normalize-private-key.mjs";

function loadEnvLocal() {
  let raw;
  try {
    raw = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
  } catch {
    return;
  }
  for (const line of raw.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (!match) continue;
    const [, key, value] = match;
    if (process.env[key] === undefined) process.env[key] = value.replace(/^["']|["']$/g, "");
  }
}
loadEnvLocal();

const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
const privateKey = normalizePrivateKey(process.env.FIREBASE_ADMIN_PRIVATE_KEY);

if (!projectId || !clientEmail || !privateKey) {
  console.error("✗ Missing FIREBASE_ADMIN_* credentials in .env.local");
  process.exit(1);
}

initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
const db = getFirestore();

/**
 * The TypeScript sources cannot be imported from plain Node, so the seed data
 * is parsed out of them instead of being duplicated here — that way this script
 * cannot drift from src/lib/blog-data.ts.
 */
async function loadBlogSeed() {
  const source = readFileSync(new URL("../src/lib/blog-data.ts", import.meta.url), "utf8");
  const posts = [];

  // Each post is a top-level object in the BLOG_POSTS array.
  const slugMatches = [...source.matchAll(/slug:\s*"([^"]+)"/g)];
  for (const match of slugMatches) {
    const startIndex = source.lastIndexOf("{", match.index);
    // Find the matching closing brace for this object literal.
    let depth = 0;
    let endIndex = startIndex;
    for (let i = startIndex; i < source.length; i++) {
      if (source[i] === "{") depth++;
      else if (source[i] === "}") {
        depth--;
        if (depth === 0) {
          endIndex = i;
          break;
        }
      }
    }
    const block = source.slice(startIndex, endIndex + 1);

    const field = (name) => {
      const quoted = block.match(new RegExp(name + ':\\s*"((?:[^"\\\\]|\\\\.)*)"'));
      if (quoted) return quoted[1].replace(/\\"/g, '"');
      const backtick = block.match(new RegExp(name + ":\\s*`([\\s\\S]*?)`"));
      return backtick ? backtick[1] : "";
    };

    const keywordsRaw = block.match(/keywords:\s*\[([^\]]*)\]/);
    const keywords = keywordsRaw
      ? [...keywordsRaw[1].matchAll(/"([^"]*)"/g)].map((k) => k[1])
      : [];

    posts.push({
      slug: field("slug"),
      date: field("date"),
      category: field("category"),
      keywords,
      title_en: field("title_en"),
      title_ar: field("title_ar"),
      excerpt_en: field("excerpt_en"),
      excerpt_ar: field("excerpt_ar"),
      content_en: field("content_en"),
      content_ar: field("content_ar"),
      coverImage: "",
      published: true,
    });
  }
  return posts;
}

const PRODUCTS = [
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

async function seedCollection(name, docs, idOf) {
  let created = 0;
  let skipped = 0;

  for (const item of docs) {
    const id = idOf(item);
    const ref = db.collection(name).doc(id);
    const snap = await ref.get();
    if (snap.exists) {
      skipped++;
      continue;
    }
    await ref.set({ ...item, id });
    created++;
  }

  console.log(`  ${name}: ${created} created, ${skipped} already present`);
}

async function main() {
  console.log("\nSeeding CMS collections...\n");

  const posts = await loadBlogSeed();
  if (posts.length === 0) {
    console.warn("  blog: no posts parsed from src/lib/blog-data.ts — skipping");
  } else {
    await seedCollection("blog", posts, (p) => p.slug);
  }

  await seedCollection("products", PRODUCTS, (p) => p.id);

  // Backfill the pipeline fields the leads inbox now relies on.
  const leadsSnap = await db.collection("leads").get();
  let patched = 0;
  for (const doc of leadsSnap.docs) {
    const data = doc.data();
    const patch = {};
    if (data.status === undefined) patch.status = data.read ? "contacted" : "new";
    if (data.notes === undefined) patch.notes = "";
    if (Object.keys(patch).length) {
      await doc.ref.update(patch);
      patched++;
    }
  }
  console.log(`  leads: ${patched} backfilled with status/notes`);

  console.log("\n✓ Seed complete\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("✗ Seed failed:", error.message || error);
    process.exit(1);
  });
