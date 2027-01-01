import type { Bilingual } from "@/content/site";

// ─────────────────────────────────────────────────────────────────────────────
//  The Lab: concept pieces designed and built by DevSmartX to show what a
//  client can ask for. They are not client work and are always labelled so.
// ─────────────────────────────────────────────────────────────────────────────

export type LabPiece = {
  id: "awan" | "dar";
  name: string;
  kind: Bilingual;
  title: Bilingual;
  summary: Bilingual;
  points: Bilingual[];
  cta: Bilingual;
  seoTitle: Bilingual;
  seoDescription: Bilingual;
  whatsapp: Bilingual;
};

export const LAB: LabPiece[] = [
  {
    id: "awan",
    name: "AWAN",
    kind: { en: "3D website · luxury store", ar: "موقع 3D · متجر فاخر" },
    title: { en: "Your competitor shows a photo. You could show this.", ar: "منافسك بيعرض صورة. إنت ممكن تعرض ده." },
    summary: {
      en: "A tourbillon watch that comes apart in mid-air and builds itself again, gear by gear, while the visitor holds the scroll. Look at the stitching, the grain in the metal, the heart beating at six o'clock. Now ask yourself how long people stay on your site.",
      ar: "ساعة توربيون بتتفك في الهوا وترجع تبني نفسها ترس ترس، والزائر هو اللي ماسك السكرول. بص على غرز الجلد، وحبيبات المعدن، والقلب اللي بيدق عند الساعة ستة. واسأل نفسك: الناس بتقعد قد إيه على موقعك؟",
    },
    points: [
      { en: "Every frame rendered like a studio photograph", ar: "كل فريم معمول كأنه متصوّر في استوديو" },
      { en: "Turns 360° under your finger, in three finishes", ar: "بتلف 360° بصباعك، بتلات ألوان" },
      { en: "Its own film for the phone, not a shrunken desktop", ar: "ليها فيلم مخصوص للموبايل، مش نسخة مصغّرة" },
    ],
    cta: { en: "Take it apart", ar: "ادخل وفكّها" },
    seoTitle: { en: "AWAN — interactive 3D store concept", ar: "AWAN أوان — تصميم متجر 3D تفاعلي" },
    seoDescription: {
      en: "An interactive 3D store concept by DevSmartX: a tourbillon watch that comes apart and assembles itself as you scroll, with a 360° product view.",
      ar: "تصميم متجر 3D تفاعلي من DevSmartX: ساعة توربيون بتتفك وتتجمّع مع السكرول، وعرض 360° للمنتج.",
    },
    whatsapp: {
      en: "Hi DevSmartX, I saw the AWAN 3D website and I want my product shown like that. I sell: ",
      ar: "أهلاً DevSmartX، شفت موقع أوان الـ 3D وعايز منتجي يتعرض كده. أنا ببيع: ",
    },
  },
  {
    id: "dar",
    name: "DAR",
    kind: { en: "Mobile app · smart home", ar: "تطبيق موبايل · بيت ذكي" },
    title: { en: "Turn off the villa lights. Go on, from here.", ar: "اطفي نور الفيلا. آه، من مكانك." },
    summary: {
      en: "A smart-home app made of liquid glass. Tap a switch and the light comes on in the house. Scroll and the camera walks you in from the garden, out to the pool and up on the roof. You will play with it for a minute without noticing, and that is the point: your customers would too.",
      ar: "تطبيق بيت ذكي من زجاج سائل. دوس على مفتاح، النور يولّع في البيت قدامك. اسكرول، الكاميرا تدخّلك من الجنينة للصالة، وبعدها البيسين، لحد فوق السطح. هتلاقي نفسك بتلعب فيه دقيقة من غير ما تاخد بالك، وده المطلوب: عميلك هيعمل زيك.",
    },
    points: [
      { en: "Scroll inside the phone to walk through the house", ar: "اسكرول جوه الموبايل وامشي جوه البيت" },
      { en: "Liquid glass that bends what is behind it", ar: "زجاج سائل بيكسر الصورة اللي وراه" },
      { en: "Fits real estate, compounds and architecture", ar: "مناسب للعقارات والكومباوندات والمعمار" },
    ],
    cta: { en: "Open DAR", ar: "افتح DAR" },
    seoTitle: { en: "DAR — smart-home app concept", ar: "DAR — تصميم تطبيق بيت ذكي" },
    seoDescription: {
      en: "A smart-home app concept by DevSmartX: liquid-glass controls over a photoreal villa, which you can try inside a phone on this page.",
      ar: "تصميم تطبيق بيت ذكي من DevSmartX: تحكم بزجاج سائل فوق فيلا واقعية، وتقدر تجرّبه جوه الموبايل في نفس الصفحة.",
    },
    whatsapp: {
      en: "Hi DevSmartX, I tried the DAR app design and I have an app idea: ",
      ar: "أهلاً DevSmartX، جرّبت تصميم تطبيق DAR وعندي فكرة تطبيق: ",
    },
  },
];

export const labPiece = (id: LabPiece["id"]) => LAB.find((l) => l.id === id)!;
