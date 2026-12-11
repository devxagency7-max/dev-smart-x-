import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  setDoc,
  where,
} from "firebase/firestore";
import { db, isFirebaseActive } from "./firebase";
import { BLOG_POSTS, type BlogPost } from "./blog-data";

export type CmsBlogPost = BlogPost & {
  id: string;
  coverImage: string;
  published: boolean;
};

/** The static articles become the first-run seed / offline fallback. */
export const DEFAULT_BLOG_POSTS: CmsBlogPost[] = BLOG_POSTS.map((post) => ({
  ...post,
  id: post.slug,
  coverImage: "",
  published: true,
}));

const MOCK_KEY = "devsmartx_blog";

function readMock(): CmsBlogPost[] {
  if (typeof window === "undefined") return DEFAULT_BLOG_POSTS;
  try {
    const stored = window.localStorage.getItem(MOCK_KEY);
    return stored ? JSON.parse(stored) : DEFAULT_BLOG_POSTS;
  } catch {
    return DEFAULT_BLOG_POSTS;
  }
}

function writeMock(list: CmsBlogPost[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(MOCK_KEY, JSON.stringify(list));
  window.dispatchEvent(new CustomEvent("mock-data-update", { detail: { key: "blog" } }));
}

const byNewest = (a: CmsBlogPost, b: CmsBlogPost) => (a.date < b.date ? 1 : -1);

/**
 * Public listing. Queries `published == true` explicitly because
 * firestore.rules only exposes published documents — an unfiltered read would
 * be rejected rather than silently returning drafts.
 */
export async function getPublishedBlogPosts(): Promise<CmsBlogPost[]> {
  if (isFirebaseActive) {
    try {
      const snap = await getDocs(
        query(collection(db, "blog"), where("published", "==", true), orderBy("date", "desc"))
      );
      const list = snap.docs.map((d) => ({ ...(d.data() as CmsBlogPost), id: d.id }));
      if (list.length) return list;
    } catch (e) {
      console.error("Firestore blog error, using fallback", e);
    }
    return DEFAULT_BLOG_POSTS;
  }
  return readMock()
    .filter((p) => p.published)
    .sort(byNewest);
}

/** Admin listing — includes drafts. Requires the `admin` claim. */
export async function getAllBlogPosts(): Promise<CmsBlogPost[]> {
  if (isFirebaseActive) {
    try {
      const snap = await getDocs(query(collection(db, "blog"), orderBy("date", "desc")));
      return snap.docs.map((d) => ({ ...(d.data() as CmsBlogPost), id: d.id }));
    } catch (e) {
      console.error("Firestore blog (admin) error, using fallback", e);
      return DEFAULT_BLOG_POSTS;
    }
  }
  return readMock().sort(byNewest);
}

export async function getPublishedBlogPostBySlug(slug: string): Promise<CmsBlogPost | null> {
  const posts = await getPublishedBlogPosts();
  return posts.find((p) => p.slug === slug) ?? null;
}

export async function saveBlogPost(id: string, data: Partial<CmsBlogPost>): Promise<void> {
  if (isFirebaseActive) {
    await setDoc(doc(db, "blog", id), { ...data, id }, { merge: true });
    return;
  }
  const list = readMock();
  const index = list.findIndex((p) => p.id === id);
  if (index !== -1) list[index] = { ...list[index], ...data, id } as CmsBlogPost;
  else list.push({ ...(data as CmsBlogPost), id });
  writeMock(list);
}

export async function deleteBlogPost(id: string): Promise<void> {
  if (isFirebaseActive) {
    await deleteDoc(doc(db, "blog", id));
    return;
  }
  writeMock(readMock().filter((p) => p.id !== id));
}

/** Turns a title into a URL-safe slug, supporting Arabic titles. */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u0600-\u06FF\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}
