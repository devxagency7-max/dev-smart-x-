import { BLOG_POSTS, type BlogPost } from "./blog-data";

// The articles live in blog-data.ts. These helpers keep the async signatures
// the blog pages were written against, so a future source can slot in here.

export type CmsBlogPost = BlogPost & { id: string; coverImage?: string };

const POSTS: CmsBlogPost[] = BLOG_POSTS.map((post) => ({ ...post, id: post.slug })).sort((a, b) =>
  a.date < b.date ? 1 : -1
);

export async function getPublishedBlogPosts(): Promise<CmsBlogPost[]> {
  return POSTS;
}

export async function getPublishedBlogPostBySlug(slug: string): Promise<CmsBlogPost | null> {
  return POSTS.find((p) => p.slug === slug) ?? null;
}
