// ─────────────────────────────────────────────────────────────────────────────
//  The portfolio. Every entry here is real client work.
//
//  To add a project: copy one entry, give it a new `id` (it becomes the URL,
//  /en/portfolio/<id>), put its images under public/work/<id>/, and redeploy.
//
//  `confidential: true` is for systems that live behind a client's login. The
//  case study then describes the work from the outside and shows the client's
//  brand instead of screens — no internal data, no screenshots.
//
//  Results must be facts that can be checked (a store listing, a live site,
//  the client's own figure). Leave `results` out rather than invent one.
// ─────────────────────────────────────────────────────────────────────────────

import type { Bilingual } from "./site";

export type ProjectCategory = "web" | "mobile" | "ai" | "automation" | "systems";

export interface ProjectLink {
  kind: "website" | "google-play" | "app-store" | "client";
  href: string;
}

export interface ProjectShot {
  src: string;
  /** desktop = 16:10 browser frame, phone = tall device frame. */
  frame: "desktop" | "phone" | "plain";
  alt: Bilingual;
}

export interface Project {
  id: string;
  category: ProjectCategory;
  client: Bilingual;
  clientLogo: string;
  /** Background behind the logo on cards (logos come on white, navy, etc.). */
  logoBg: string;
  sector: Bilingual;
  title: Bilingual;
  summary: Bilingual;
  /** The line that stops the reader on the card. A question or a fact from the work, never an invented number. */
  hook: Bilingual;
  /** Closing question and invitation, above the WhatsApp button. */
  ask: { title: Bilingual; text: Bilingual };
  challenge: Bilingual;
  solution: Bilingual;
  features: { en: string[]; ar: string[] };
  results?: { value: string; label: Bilingual }[];
  tags: string[];
  links: ProjectLink[];
  confidential?: boolean;
  /** Card / hero image. Confidential projects use the client logo instead. */
  cover?: string;
  gallery?: ProjectShot[];
  /** Accent used for the card's glow and tag colour. */
  accent: string;
  featured?: boolean;
}

export const CATEGORY_LABELS: Record<ProjectCategory | "all", Bilingual> = {
  all: { en: "All", ar: "الكل" },
  web: { en: "Websites & E-commerce", ar: "مواقع ومتاجر" },
  mobile: { en: "Mobile Apps", ar: "تطبيقات موبايل" },
  systems: { en: "Business Systems", ar: "أنظمة إدارة" },
  automation: { en: "AI Automation", ar: "أتمتة ذكية" },
  ai: { en: "AI Solutions", ar: "حلول ذكاء اصطناعي" },
};

export const PROJECTS: Project[] = [
  // ── 545 ─────────────────────────────────────────────────────────────────
  {
    id: "545-store",
    category: "web",
    featured: true,
    client: { en: "545", ar: "545" },
    clientLogo: "/clients/545.webp",
    logoBg: "#11151c",
    sector: { en: "Fashion e-commerce", ar: "تجارة إلكترونية — ملابس" },
    title: { en: "545 — A complete online store", ar: "545 — متجر إلكتروني متكامل" },
    summary: {
      en: "A bilingual store for an Egyptian socks and sportswear brand: catalogue, build-your-own six-pack, order tracking, an admin panel, Telegram alerts and a live link to the shipping company.",
      ar: "متجر بالعربي والإنجليزي لبراند مصري للشرابات والملابس الرياضية: كتالوج، باك الـ٦ اللي العميل بيكوّنه بنفسه، تتبع الطلبات، لوحة تحكم، تنبيهات تليجرام، وربط مباشر بشركة الشحن.",
    },
    hook: { en: "How many orders slip away while you copy them out by hand?", ar: "كام طلب بيضيع منك وإنت بتنقله بإيدك لشركة الشحن؟" },
    ask: {
      title: { en: "Is your shop still running on chats and a spreadsheet?", ar: "محلك لسه ماشي بالشات والشيت؟" },
      text: { en: "Tell us what you sell. We will tell you what the store should do on its own, so you can get back to selling.", ar: "قولنا بتبيع إيه، ونقولك إيه اللي المتجر يعمله لوحده وإنت تفضى للبيع." },
    },
    challenge: {
      en: "545 sells dozens of designs in small batches, mostly as mix-and-match packs. Off-the-shelf store builders could not handle a pack the customer assembles themselves, and every order still had to be copied by hand to the courier.",
      ar: "545 بيبيع عشرات التصميمات بكميات صغيرة، وأغلب البيع باكات العميل بيختارها بنفسه. منصات المتاجر الجاهزة مكانتش بتدعم باك يكوّنه العميل، وكل طلب كان لازم يتنقل يدوي لشركة الشحن.",
    },
    solution: {
      en: "We built the store from scratch around the brand: a fast storefront in Arabic and English, a six-pack builder that prices the pack as it fills, a customer order-tracking page and a spin-the-wheel offer. Behind it sits an admin panel for products, stock and orders. New orders arrive on Telegram the moment they are placed and are sent straight to the shipping company — no copying, no missed orders.",
      ar: "بنينا المتجر من الصفر على مقاس البراند: واجهة سريعة بالعربي والإنجليزي، أداة تكوين باك الـ٦ اللي بتحسب السعر وانت بتختار، صفحة يتابع منها العميل طلبه، وعجلة عروض. ووراه لوحة تحكم للمنتجات والمخزون والطلبات. أي طلب جديد بيوصل على تليجرام في نفس اللحظة وبيتبعت مباشرة لشركة الشحن — من غير نقل يدوي ولا طلبات بتضيع.",
    },
    features: {
      en: [
        "Bilingual storefront (Arabic / English)",
        "Build-your-own six-pack with live pricing",
        "Customer order tracking",
        "Admin panel for products, stock and orders",
        "Instant order alerts on Telegram",
        "Direct integration with the shipping company",
      ],
      ar: [
        "متجر بالعربي والإنجليزي",
        "تكوين باك الـ٦ بسعر لحظي",
        "تتبع الطلب للعميل",
        "لوحة تحكم للمنتجات والمخزون والطلبات",
        "تنبيهات فورية للطلبات على تليجرام",
        "ربط مباشر بشركة الشحن",
      ],
    },
    results: [
      { value: "60+", label: { en: "Products online", ar: "منتج على المتجر" } },
      { value: "2", label: { en: "Languages", ar: "لغة" } },
      { value: "1", label: { en: "Link to the courier, no manual entry", ar: "ربط مباشر بالشحن بدون إدخال يدوي" } },
    ],
    tags: ["Next.js", "E-commerce", "Admin panel", "Telegram Bot", "Shipping API"],
    links: [{ kind: "website", href: "https://545-eg.com" }],
    cover: "/work/545/home.webp",
    gallery: [
      { src: "/work/545/home.webp", frame: "desktop", alt: { en: "545 home page", ar: "الصفحة الرئيسية لمتجر 545" } },
      { src: "/work/545/shop.webp", frame: "desktop", alt: { en: "Catalogue with filters", ar: "صفحة المنتجات بالفلاتر" } },
      { src: "/work/545/product.webp", frame: "desktop", alt: { en: "Product page", ar: "صفحة المنتج" } },
      { src: "/work/545/sixpack.webp", frame: "desktop", alt: { en: "Six-pack builder", ar: "أداة تكوين باك الـ٦" } },
      { src: "/work/545/mobile-home.webp", frame: "phone", alt: { en: "Store on mobile", ar: "المتجر على الموبايل" } },
      { src: "/work/545/mobile-product.webp", frame: "phone", alt: { en: "Product on mobile", ar: "المنتج على الموبايل" } },
      { src: "/work/545/mobile-sixpack.webp", frame: "phone", alt: { en: "Six-pack builder on mobile", ar: "تكوين الباك على الموبايل" } },
    ],
    accent: "#5FA8FF",
  },

  // ── Khaleek Qoraeb ──────────────────────────────────────────────────────
  {
    id: "khaleek-qoraeb",
    category: "mobile",
    featured: true,
    client: { en: "Khaleek Qoraeb", ar: "خليك قريب" },
    clientLogo: "/clients/khaleek.webp",
    logoBg: "#eef0ef",
    sector: { en: "Student housing", ar: "سكن الطلبة" },
    title: { en: "Khaleek Qoraeb — Student housing app", ar: "خليك قريب — تطبيق سكن الطلبة" },
    summary: {
      en: "An iOS and Android app where students in Beni Suef find, check and book housing from wherever they are — with verified listings, a confirmation deposit and in-app chat.",
      ar: "تطبيق iOS وأندرويد الطلبة في بني سويف بيلاقوا فيه سكن، يشوفوه ويحجزوه وهما في مكانهم — بإعلانات متراجعة، وعربون تأكيد، ومحادثة جوه التطبيق.",
    },
    hook: { en: "They used to travel just to see a flat. Now they book it from bed.", ar: "كانوا بيسافروا علشان يشوفوا شقة. دلوقتي بيحجزوها وهما في السرير." },
    ask: {
      title: { en: "That app idea you keep putting off: who will launch it first?", ar: "فكرة التطبيق اللي مأجّلها من زمان: مين هينزّلها الأول، إنت ولا غيرك؟" },
      text: { en: "Send us the idea in two lines, even if it is half-formed. We took this one from a blank page to both app stores.", ar: "ابعتلنا الفكرة في سطرين، حتى لو لسه مش كاملة. التطبيق ده مسكناه من ورقة فاضية لحد المتجرين." },
    },
    challenge: {
      en: "Students coming to Beni Suef had to travel just to view a flat, deal with listings that did not match reality, and had no safe way to hold a place before arriving.",
      ar: "الطلبة اللي جايين بني سويف كانوا بيسافروا مخصوص علشان يعاينوا شقة، ويتعاملوا مع إعلانات مش مطابقة للحقيقة، ومفيش طريقة آمنة يحجزوا بيها مكان قبل ما يوصلوا.",
    },
    solution: {
      en: "We designed and built the app end to end and published it on both stores. Owners and admins add apartments, rooms and beds with photos, videos and house rules; every listing is reviewed before it goes live. Students filter by area, price, type and gender, view the place remotely, pay a confirmation fee to hold it and settle the rest on arrival. A roommate-matching feature pairs students with similar preferences, and all communication stays inside the app.",
      ar: "صممنا وبنينا التطبيق من أوله لآخره ورفعناه على المتجرين. الملاك والأدمنز بيضيفوا شقق وغرف وسراير بالصور والفيديو وقواعد السكن، وكل إعلان بيتراجع قبل ما ينزل. الطالب بيفلتر بالمنطقة والسعر والنوع (شباب/بنات)، يشوف المكان وهو قاعد في بيته، يدفع رسوم تأكيد يحجز بيها، ويكمّل الباقي عند الاستلام. وفيه خاصية لاختيار الروميت المناسب حسب التفضيلات، وكل التواصل بيتم جوه التطبيق.",
    },
    features: {
      en: [
        "Live on Google Play and the App Store",
        "Search by area, price, type and gender",
        "Photos, videos and rules for every place",
        "Booking with a confirmation deposit",
        "Roommate matching",
        "In-app chat and admin review of listings",
      ],
      ar: [
        "متاح على Google Play وApp Store",
        "بحث بالمنطقة والسعر والنوع",
        "صور وفيديو وقواعد لكل سكن",
        "حجز بعربون تأكيد",
        "اختيار الروميت المناسب",
        "محادثة داخل التطبيق ومراجعة الإعلانات",
      ],
    },
    results: [
      { value: "1K+", label: { en: "Downloads on Google Play", ar: "تحميل على Google Play" } },
      { value: "2", label: { en: "App stores", ar: "متجر تطبيقات" } },
    ],
    tags: ["iOS", "Android", "Payments", "Booking", "Chat"],
    links: [
      { kind: "google-play", href: "https://play.google.com/store/apps/details?id=com.khaliyk.qarib" },
      { kind: "app-store", href: "https://apps.apple.com/eg/app/%D8%AE%D9%84%D9%8A%D9%83-%D9%82%D8%B1%D9%8A%D8%A8/id6761537447" },
      { kind: "website", href: "https://khaleek-qoraeb.vercel.app/" },
    ],
    cover: "/work/khaleek/app-3.webp",
    gallery: [
      { src: "/work/khaleek/screen-3.webp", frame: "phone", alt: { en: "Home: featured and recent places", ar: "الرئيسية: سكن مميز ومضاف حديثاً" } },
      { src: "/work/khaleek/screen-4.webp", frame: "phone", alt: { en: "Apartment details and booking", ar: "تفاصيل الشقة والحجز" } },
      { src: "/work/khaleek/screen-2.webp", frame: "phone", alt: { en: "App screen", ar: "شاشة من التطبيق" } },
      { src: "/work/khaleek/screen-5.webp", frame: "phone", alt: { en: "App screen", ar: "شاشة من التطبيق" } },
      { src: "/work/khaleek/screen-1.webp", frame: "phone", alt: { en: "Launch screen", ar: "شاشة البداية" } },
    ],
    accent: "#2fbf9b",
  },

  // ── TAQA Arabia — safety ────────────────────────────────────────────────
  {
    id: "taqa-safety-detection",
    category: "ai",
    featured: true,
    client: { en: "TAQA Arabia — TAQA Gas", ar: "طاقة عربية — طاقة غاز" },
    clientLogo: "/clients/taqa.webp",
    logoBg: "#ffffff",
    sector: { en: "Energy", ar: "الطاقة" },
    title: { en: "AI Safety & Theft Detection", ar: "منصة السلامة وكشف السرقات بالذكاء الاصطناعي" },
    summary: {
      en: "A security platform for gas stations and storage facilities that spots safety violations, unauthorised access and suspicious activity on camera in real time.",
      ar: "منصة أمان لمحطات الغاز ومنشآت التخزين بتكشف مخالفات السلامة والدخول غير المصرح والنشاط المريب من الكاميرات لحظياً.",
    },
    hook: { en: "Your cameras record everything. Who is actually watching?", ar: "كاميراتك بتسجل كل حاجة. بس مين اللي بيتفرج؟" },
    ask: {
      title: { en: "Would you rather find out now, or from the recording tomorrow?", ar: "تحب تعرف دلوقتي، ولا من التسجيل بكرة؟" },
      text: { en: "Tell us what your cameras should catch. We work on top of the ones you already have.", ar: "قولنا عايز كاميراتك تلقط إيه. بنشتغل على الكاميرات اللي عندك أصلاً." },
    },
    challenge: {
      en: "Gas sites run around the clock with many cameras and few people watching them. Missing protective gear, a stranger in a restricted zone or a theft attempt could go unnoticed until it was too late.",
      ar: "مواقع الغاز شغالة طول اليوم بكاميرات كتير وناس قليلة بتراقبها. إن حد ناسي معدات الوقاية، أو غريب دخل منطقة ممنوعة، أو محاولة سرقة — ممكن تعدي من غير ما حد ياخد باله إلا بعد فوات الأوان.",
    },
    solution: {
      en: "We built an AI layer over the existing cameras. It checks protective-equipment compliance, detects people in restricted zones and flags suspicious behaviour, then pushes an instant alert to the right person. A dashboard shows live monitoring, a site heat-map and analytics, and every event becomes an incident that can be followed up and exported as a report.",
      ar: "بنينا طبقة ذكاء اصطناعي فوق الكاميرات الموجودة. بتتأكد من ارتداء معدات الوقاية، وتكشف أي حد في المناطق الممنوعة، وتلقط السلوك المريب، وتبعت تنبيه فوري للشخص المسؤول. ولوحة تحكم فيها مراقبة مباشرة وخريطة للموقع وتحليلات، وكل حدث بيتحول لبلاغ يتتابع ويتطلع منه تقرير.",
    },
    features: {
      en: ["AI-powered detection on existing cameras", "PPE compliance checks", "Instant alerts", "Live monitoring dashboard", "Incident management & reports", "Smart analytics"],
      ar: ["كشف بالذكاء الاصطناعي على الكاميرات الحالية", "التحقق من معدات الوقاية", "تنبيهات فورية", "لوحة مراقبة مباشرة", "إدارة البلاغات والتقارير", "تحليلات ذكية"],
    },
    tags: ["Computer Vision", "Real-time alerts", "Dashboard", "Mobile app"],
    links: [{ kind: "client", href: "https://taqagas.com.eg" }],
    cover: "/work/taqa/safety.webp",
    gallery: [
      { src: "/work/taqa/safety.webp", frame: "plain", alt: { en: "Dashboard, live monitoring and incident screens", ar: "لوحة التحكم والمراقبة المباشرة وإدارة البلاغات" } },
    ],
    accent: "#ef4444",
  },

  // ── TAQA Arabia — contracts ─────────────────────────────────────────────
  {
    id: "taqa-contract-analysis",
    category: "ai",
    client: { en: "TAQA Arabia — TAQA Gas", ar: "طاقة عربية — طاقة غاز" },
    clientLogo: "/clients/taqa.webp",
    logoBg: "#ffffff",
    sector: { en: "Energy", ar: "الطاقة" },
    title: { en: "AI Contract Analysis Platform", ar: "منصة تحليل العقود بالذكاء الاصطناعي" },
    summary: {
      en: "Reads contracts with OCR, understands them, pulls out the key information and exports clean, structured data to Excel, PDF or CSV.",
      ar: "بتقرا العقود بالـOCR، تفهمها، تطلّع المعلومات المهمة، وتصدّر بيانات منظمة لـExcel أو PDF أو CSV.",
    },
    hook: { en: "There is a clause in one of your contracts that nobody has read.", ar: "فيه بند في عقد من عقودك محدش قراه لحد دلوقتي." },
    ask: {
      title: { en: "Who on your team is still typing contracts into a sheet?", ar: "مين في فريقك لسه بيكتب العقود في شيت بإيده؟" },
      text: { en: "Tell us what your documents look like and what you need out of them.", ar: "قولنا شكل المستندات عندك إيه، ومحتاج تطلّع منها إيه." },
    },
    challenge: {
      en: "Contracts arrived as scans and PDFs. Someone had to read each one and type the parties, dates, values and obligations into a sheet — slow, repetitive and easy to get wrong.",
      ar: "العقود كانت بتيجي ممسوحة ضوئياً أو PDF، وكان لازم حد يقرا كل عقد ويكتب الأطراف والتواريخ والقيم والالتزامات في شيت — شغل بطيء ومتكرر وسهل يحصل فيه غلط.",
    },
    solution: {
      en: "We built a platform that takes the document as it is, runs OCR, analyses the content with AI and identifies the key fields and clauses. The team reviews the result on screen and exports it in the format they need.",
      ar: "بنينا منصة بتاخد المستند زي ما هو، تشغّل عليه OCR، وتحلل المحتوى بالذكاء الاصطناعي وتحدد البيانات والبنود المهمة. الفريق بيراجع النتيجة على الشاشة ويصدّرها بالصيغة اللي محتاجها.",
    },
    features: {
      en: ["OCR for scanned contracts", "AI understanding of contract content", "Key information & clause extraction", "Review screen", "Export to Excel, PDF and CSV"],
      ar: ["OCR للعقود الممسوحة", "فهم محتوى العقد بالذكاء الاصطناعي", "استخراج البيانات والبنود المهمة", "شاشة مراجعة", "تصدير Excel وPDF وCSV"],
    },
    tags: ["OCR", "AI", "Document processing"],
    links: [{ kind: "client", href: "https://taqagas.com.eg" }],
    cover: "/work/taqa/contracts.webp",
    gallery: [
      { src: "/work/taqa/contracts.webp", frame: "plain", alt: { en: "Upload, analysis and export screens", ar: "شاشات الرفع والتحليل والتصدير" } },
    ],
    accent: "#14b8a6",
  },

  // ── Nahda Beni Suef Foundation (confidential) ───────────────────────────
  {
    id: "nahda-beni-suef",
    category: "systems",
    featured: true,
    confidential: true,
    client: { en: "Nahda Beni Suef Foundation", ar: "مؤسسة نهضة بني سويف" },
    clientLogo: "/clients/nahda.webp",
    logoBg: "#ffffff",
    sector: { en: "Non-profit", ar: "العمل الأهلي" },
    title: { en: "Case management system — web & mobile", ar: "نظام إدارة الحالات — ويب وتطبيق" },
    summary: {
      en: "A complete web and mobile system that manages more than 15,000 cases for one of Beni Suef's charitable foundations — built on data we cleaned, organised and analysed first.",
      ar: "نظام ويب وتطبيق متكامل بيدير أكتر من 15 ألف حالة لواحدة من مؤسسات العمل الأهلي في بني سويف — مبني على بيانات نظفناها ونظمناها وحللناها الأول.",
    },
    hook: { en: "15,000 cases, and it all started with files nobody could trust.", ar: "15 ألف حالة، والبداية كانت ملفات محدش يقدر يعتمد عليها." },
    ask: {
      title: { en: "Is your data messier than you admit?", ar: "بياناتك ملخبطة أكتر ما بتقول؟" },
      text: { en: "Good. That is exactly where we start: we clean it first, then build the system on top.", ar: "حلو، إحنا بنبدأ من هنا بالظبط: ننضّفها الأول، وبعدين نبني السيستم فوقيها." },
    },
    challenge: {
      en: "Years of case records were spread across files, duplicated and inconsistent. The foundation could not get a clear picture of who it serves or follow each case reliably.",
      ar: "سجلات الحالات على مدار سنين كانت متفرقة ومتكررة ومش متسقة، والمؤسسة مكانتش قادرة تشوف صورة واضحة للي بتخدمهم ولا تتابع كل حالة بشكل موثوق.",
    },
    solution: {
      en: "We started with the data: cleaning, de-duplicating and structuring it, then analysing it so the foundation could see its case load clearly. On top of that we built a web system and a mobile app to register, follow up and manage every case, with permissions for each role and reports that support decisions. The system is private to the foundation, so we show the work, not the screens.",
      ar: "بدأنا بالبيانات: نظفناها وشلنا التكرار ونظمناها، وبعدين حللناها علشان المؤسسة تشوف حجم الحالات بوضوح. وفوق ده بنينا نظام ويب وتطبيق موبايل لتسجيل ومتابعة وإدارة كل حالة، بصلاحيات لكل دور وتقارير بتساعد في اتخاذ القرار. النظام خاص بالمؤسسة، فبنعرض الشغل مش الشاشات.",
    },
    features: {
      en: ["Web system + mobile app", "Data cleaning and de-duplication", "Case-load analysis", "Case registration and follow-up", "Role-based permissions", "Decision-support reports"],
      ar: ["نظام ويب + تطبيق موبايل", "تنظيف البيانات وإزالة التكرار", "تحليل حجم الحالات", "تسجيل ومتابعة الحالات", "صلاحيات حسب الدور", "تقارير لدعم القرار"],
    },
    results: [
      { value: "15K+", label: { en: "Cases managed", ar: "حالة بتتدار" } },
      { value: "2", label: { en: "Platforms: web & mobile", ar: "منصة: ويب وموبايل" } },
    ],
    tags: ["Web system", "Mobile app", "Data analysis", "Reports"],
    links: [],
    accent: "#e8892b",
  },

  // ── Al-Aqsa Constructions (confidential) ────────────────────────────────
  {
    id: "al-aqsa-automation",
    category: "automation",
    confidential: true,
    client: { en: "Al-Aqsa Constructions", ar: "الأقصى للمقاولات" },
    clientLogo: "/clients/alaqsa.webp",
    logoBg: "#0b0c3f",
    sector: { en: "Construction", ar: "المقاولات" },
    title: { en: "AI procurement automation on Telegram & WhatsApp", ar: "أتمتة المشتريات بالذكاء الاصطناعي على تليجرام وواتساب" },
    summary: {
      en: "Site teams send a photo on Telegram; AI reads it, checks it against the warehouse and supply records, and sends the order to the right supplier on WhatsApp — all tracked and reviewed in one system.",
      ar: "فريق الموقع يبعت صورة على تليجرام؛ الذكاء الاصطناعي يقراها، يراجعها على المخازن والتوريدات، ويبعت الطلب للمورد المناسب على واتساب — وكله بيتسجل ويتراجع على سيستم واحد.",
    },
    hook: { en: "One photo from the site, and the order is already with the supplier.", ar: "صورة واحدة من الموقع، والطلب بقى عند المورد." },
    ask: {
      title: { en: "How many messages does it take you to buy one load of cement?", ar: "كام رسالة بتتبعت عندك علشان تشتري نقلة أسمنت واحدة؟" },
      text: { en: "Tell us how a request travels in your company today. We will show you which steps can disappear.", ar: "احكيلنا الطلب بيمشي إزاي في شركتك النهارده، ونوريك أنهي خطوات ممكن تختفي." },
    },
    challenge: {
      en: "Material requests came from sites as photos and messages. Checking them against stock, chasing suppliers and following up deliveries was manual, slow and hard to audit.",
      ar: "طلبات الخامات كانت بتيجي من المواقع صور ورسايل، ومراجعتها على المخزن ومتابعة الموردين والتوريدات كان شغل يدوي وبطيء وصعب مراجعته.",
    },
    solution: {
      en: "We built an AI automation loop around the tools the team already uses. Requests arrive on Telegram, OCR reads photos and documents, the system checks warehouse balances and previous supplies, then sends the order directly to the supplier on WhatsApp. Every step is logged in the system for review and approval, and the loop keeps following up until the supply is closed.",
      ar: "بنينا دورة أتمتة بالذكاء الاصطناعي حوالين الأدوات اللي الفريق بيستخدمها أصلاً. الطلبات بتوصل على تليجرام، والـOCR بيقرا الصور والمستندات، والسيستم بيراجع أرصدة المخازن والتوريدات السابقة، وبعدين يبعت الطلب مباشرة للمورد على واتساب. كل خطوة بتتسجل على السيستم للمراجعة والاعتماد، والدورة بتفضل تتابع لحد ما التوريد يتقفل.",
    },
    features: {
      en: ["Requests received on Telegram", "OCR on photos and documents", "Warehouse and supply checks", "Orders sent to suppliers on WhatsApp", "Review and approval in the system", "Automatic follow-up loop"],
      ar: ["استقبال الطلبات على تليجرام", "قراءة الصور والمستندات OCR", "مراجعة المخازن والتوريدات", "إرسال الطلبات للموردين على واتساب", "مراجعة واعتماد على السيستم", "دورة متابعة تلقائية"],
    },
    tags: ["AI Automation", "OCR", "Telegram Bot", "WhatsApp"],
    links: [{ kind: "client", href: "https://www.facebook.com/profile.php?id=61589157917268" }],
    accent: "#d7262f",
  },

  // ── Top Service (confidential) ──────────────────────────────────────────
  {
    id: "top-service-ai-hr",
    category: "ai",
    confidential: true,
    client: { en: "Top Service — HR Consultancy", ar: "توب سيرفيس — استشارات الموارد البشرية" },
    clientLogo: "/clients/topservice.webp",
    logoBg: "#ffffff",
    sector: { en: "Human resources", ar: "الموارد البشرية" },
    title: { en: "AI HR — from CV to booked interview", ar: "AI HR — من السيرة الذاتية لحد ميعاد المقابلة" },
    summary: {
      en: "An AI recruiting assistant that screens incoming CVs, ranks the best candidates, asks them screening questions before the HR interview and books the meeting.",
      ar: "مساعد توظيف بالذكاء الاصطناعي بيفرز السير الذاتية اللي بتوصل، يرتب أفضل المرشحين، يسألهم أسئلة مبدئية قبل مقابلة الـHR، ويحجز الميعاد.",
    },
    hook: { en: "The best candidate is in CV number 214. Will you get that far?", ar: "أحسن مرشح في السي في رقم 214. هتوصله؟" },
    ask: {
      title: { en: "How many days does your team lose reading CVs?", ar: "كام يوم بيضيع من فريقك في قراية السي فيهات؟" },
      text: { en: "Tell us which role is hardest to fill. We will show you how a shortlist can reach you with the answers in it.", ar: "قولنا أصعب وظيفة بتدوّر لها على حد، ونوريك إزاي القايمة توصلك جاهزة والإجابات فيها." },
    },
    challenge: {
      en: "Every opening brought in hundreds of CVs. The HR team spent days reading them and arranging calls before talking to a single strong candidate.",
      ar: "كل وظيفة كانت بتجيب مئات السير الذاتية، وفريق الـHR كان بيقضي أيام في قرايتها وترتيب المكالمات قبل ما يتكلم مع مرشح واحد قوي.",
    },
    solution: {
      en: "We built an AI HR system that reads every CV against the role, filters and ranks the candidates, and holds a short AI pre-interview with the strongest ones. It then proposes times and books the meeting with the company's HR — so the team starts with a shortlist, answers already in hand.",
      ar: "بنينا نظام AI HR بيقرا كل سيرة ذاتية على متطلبات الوظيفة، يفلتر ويرتب المرشحين، ويعمل مقابلة أولية قصيرة بالذكاء الاصطناعي مع الأقوى فيهم. وبعدين يقترح مواعيد ويحجز المقابلة مع الـHR في الشركة — فالفريق يبدأ بقائمة مختصرة والإجابات جاهزة قدامه.",
    },
    features: {
      en: ["CV screening against each role", "Candidate ranking", "AI pre-interview questions", "Automatic interview scheduling", "Shortlist ready for HR"],
      ar: ["فرز السير الذاتية حسب الوظيفة", "ترتيب المرشحين", "أسئلة مقابلة أولية بالذكاء الاصطناعي", "حجز مواعيد المقابلات تلقائياً", "قائمة مختصرة جاهزة للـHR"],
    },
    tags: ["AI", "Recruiting", "Scheduling", "Document understanding"],
    links: [{ kind: "client", href: "https://topservice.com.eg/hr-consultancy/" }],
    accent: "#1aa7d8",
  },
];

export function getProject(id: string): Project | undefined {
  return PROJECTS.find((p) => p.id === id);
}

/** One entry per client, in portfolio order, for the client ring. */
export function getClients() {
  const seen = new Map<string, { name: Bilingual; logo: string; logoBg: string; sector: Bilingual; projects: Project[]; website?: string }>();
  for (const p of PROJECTS) {
    const key = p.clientLogo;
    const entry = seen.get(key);
    const website = p.links.find((l) => l.kind === "website" || l.kind === "client")?.href;
    if (entry) entry.projects.push(p);
    else seen.set(key, { name: p.client, logo: p.clientLogo, logoBg: p.logoBg, sector: p.sector, projects: [p], website });
  }
  return [...seen.values()];
}

/**
 * 545 runs in two languages, so its screenshots exist twice: the Arabic site
 * for the Arabic page, the English site (under /work/545/en/) for the English
 * page. Every other image is shared.
 */
const EN_545 = /^\/work\/545\/(home|shop|product|sixpack|mobile-home|mobile-product|mobile-sixpack)\.webp$/;
export function shotFor(src: string, locale: string): string {
  return locale === "en" && EN_545.test(src) ? src.replace("/work/545/", "/work/545/en/") : src;
}
