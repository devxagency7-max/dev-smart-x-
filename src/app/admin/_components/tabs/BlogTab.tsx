"use client";

import { useMemo, useState } from "react";
import { Edit3, ExternalLink, Plus, Trash2, X } from "lucide-react";
import {
  deleteBlogPost,
  getAllBlogPosts,
  saveBlogPost,
  slugify,
  type CmsBlogPost,
} from "@/lib/blog-service";
import { blogPostSchema, fieldErrors } from "@/lib/validation";
import { logAdminAction } from "@/lib/audit-log";
import { EntityForm, EntityTable } from "../EntityTable";
import {
  Badge,
  Field,
  GhostButton,
  IconButton,
  ImageUploadField,
  Panel,
  PanelHeader,
  SaveButton,
  SearchInput,
  SelectField,
  TextAreaField,
  ToggleField,
  joinList,
  splitList,
  type ConfirmState,
  type ToastType,
} from "../ui";

const CATEGORIES = ["AI", "Software", "Automation", "Enterprise", "Case Study", "News"];

type PostForm = {
  id: string;
  slug: string;
  date: string;
  category: string;
  keywords: string;
  title_en: string;
  title_ar: string;
  excerpt_en: string;
  excerpt_ar: string;
  content_en: string;
  content_ar: string;
  coverImage: string;
  published: boolean;
};

const emptyForm = (): PostForm => ({
  id: "",
  slug: "",
  date: new Date().toISOString().slice(0, 10),
  category: CATEGORIES[0],
  keywords: "",
  title_en: "",
  title_ar: "",
  excerpt_en: "",
  excerpt_ar: "",
  content_en: "",
  content_ar: "",
  coverImage: "",
  published: true,
});

export default function BlogTab({
  posts,
  setPosts,
  showToast,
  askConfirm,
}: {
  posts: CmsBlogPost[];
  setPosts: (next: CmsBlogPost[]) => void;
  showToast: (msg: string, type?: ToastType) => void;
  askConfirm: (state: ConfirmState) => void;
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "published" | "draft">("all");
  const [form, setForm] = useState<PostForm | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const draftCount = posts.filter((p) => !p.published).length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((p) => {
      if (filter === "published" && !p.published) return false;
      if (filter === "draft" && p.published) return false;
      if (!q) return true;
      return [p.title_en, p.title_ar, p.slug, p.category, joinList(p.keywords)]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [posts, search, filter]);

  const set = (key: keyof PostForm) => (value: any) =>
    setForm((f) => (f ? { ...f, [key]: value } : f));

  const startAdd = () => {
    setForm(emptyForm());
    setIsNew(true);
    setErrors({});
  };

  const startEdit = (post: CmsBlogPost) => {
    setForm({
      ...emptyForm(),
      ...post,
      keywords: joinList(post.keywords),
      coverImage: post.coverImage || "",
      published: post.published !== false,
    });
    setIsNew(false);
    setErrors({});
  };

  const close = () => {
    setForm(null);
    setErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setErrors({});

    // Derive the slug from the English title when the author left it blank.
    const slug = form.slug.trim() || slugify(form.title_en);

    const parsed = blogPostSchema.safeParse({
      ...form,
      slug,
      keywords: splitList(form.keywords),
    });

    if (!parsed.success) {
      const issues = fieldErrors(parsed.error);
      setErrors(issues);
      showToast(`Please fix ${Object.keys(issues).length} field(s)`, "error");
      return;
    }

    // The slug is the public URL, so it has to stay unique.
    const clash = posts.find((p) => p.slug === slug && p.id !== form.id);
    if (clash) {
      setErrors({ slug: "Another post already uses this slug" });
      showToast("That slug is already taken", "error");
      return;
    }

    setPending(true);
    try {
      // New posts key on the slug so the document id matches the URL.
      const id = form.id || slug;
      await saveBlogPost(id, { ...parsed.data, id });
      setPosts(await getAllBlogPosts());
      logAdminAction(isNew ? "create" : "update", "blog", id, form.title_en);
      showToast(
        parsed.data.published
          ? isNew
            ? "Article published ✓"
            : "Article updated ✓"
          : "Draft saved — not visible on the site",
      );
      close();
    } catch (error) {
      console.error(error);
      showToast(`Could not save article: ${(error as Error).message || "unknown error"}`, "error");
    } finally {
      setPending(false);
    }
  };

  const togglePublished = async (post: CmsBlogPost) => {
    try {
      await saveBlogPost(post.id, { ...post, published: !post.published });
      setPosts(await getAllBlogPosts());
      logAdminAction("publish", "blog", post.id, post.title_en);
      showToast(post.published ? "Moved to drafts" : "Article published ✓", "info");
    } catch (error) {
      showToast(`Could not update article: ${(error as Error).message}`, "error");
    }
  };

  const handleDelete = (post: CmsBlogPost) =>
    askConfirm({
      msg: "Delete this article?",
      detail: `"${post.title_en}" will be removed, and /blog/${post.slug} will stop resolving.`,
      onConfirm: async () => {
        try {
          await deleteBlogPost(post.id);
          setPosts(posts.filter((p) => p.id !== post.id));
          logAdminAction("delete", "blog", post.id, post.title_en);
          showToast("Article deleted", "info");
        } catch (error) {
          showToast(`Delete failed: ${(error as Error).message}`, "error");
        }
      },
    });

  return (
    <Panel>
      <PanelHeader
        title="Blog CMS"
        subtitle={`${posts.length} articles · ${draftCount} drafts`}
        actions={
          !form && (
            <>
              <SearchInput value={search} onChange={setSearch} placeholder="Search articles..." />
              <GhostButton tone="cyan" onClick={startAdd}>
                <Plus className="w-3.5 h-3.5" />
                <span>Write article</span>
              </GhostButton>
            </>
          )
        }
      />

      {!form && (
        <div className="max-w-xs">
          <SelectField
            label="Publish state"
            value={filter}
            onChange={(v) => setFilter(v as "all" | "published" | "draft")}
            options={[
              { value: "all", label: `All articles (${posts.length})` },
              { value: "published", label: `Published (${posts.length - draftCount})` },
              { value: "draft", label: `Drafts (${draftCount})` },
            ]}
          />
        </div>
      )}

      {!form ? (
        <EntityTable
          items={filtered}
          emptyLabel={posts.length === 0 ? "No articles yet" : "Nothing matches this filter"}
          emptyHint={
            posts.length === 0
              ? "Articles published here appear on /blog and in the sitemap."
              : undefined
          }
          columns={[
            {
              header: "Title",
              render: (p) => (
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="font-semibold text-white break-words">{p.title_en}</span>
                  <span className="text-white/35 font-mono text-[10px] break-all">/{p.slug}</span>
                </div>
              ),
            },
            {
              header: "Category",
              render: (p) => <span className="text-brand-cyan font-mono">{p.category || "—"}</span>,
            },
            {
              header: "Date",
              render: (p) => <span className="text-white/50 font-mono">{p.date}</span>,
              hideBelowLg: true,
            },
            {
              header: "Arabic",
              render: (p) =>
                p.title_ar && p.content_ar ? (
                  <Badge tone="green">Complete</Badge>
                ) : (
                  <Badge tone="amber">Missing</Badge>
                ),
              hideBelowLg: true,
            },
            {
              header: "Status",
              render: (p) =>
                p.published ? <Badge tone="green">Published</Badge> : <Badge tone="neutral">Draft</Badge>,
            },
          ]}
          rowActions={(p) => (
            <>
              {p.published && (
                <a
                  href={`/en/blog/${p.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="View live article"
                  title="View live article"
                  className="p-1.5 rounded bg-white/5 text-white/70 hover:bg-white/10 transition-all"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              <IconButton
                label={p.published ? "Move to drafts" : "Publish article"}
                tone={p.published ? "neutral" : "green"}
                onClick={() => togglePublished(p)}
              >
                <span className="text-[10px] font-bold font-syne px-0.5">
                  {p.published ? "OFF" : "ON"}
                </span>
              </IconButton>
              <IconButton label="Edit article" tone="cyan" onClick={() => startEdit(p)}>
                <Edit3 className="w-3.5 h-3.5" />
              </IconButton>
              <IconButton label="Delete article" tone="red" onClick={() => handleDelete(p)}>
                <Trash2 className="w-3.5 h-3.5" />
              </IconButton>
            </>
          )}
        />
      ) : (
        <EntityForm
          title={isNew ? "New article" : `Edit: ${form.title_en || "article"}`}
          onSubmit={handleSubmit}
          onCancel={close}
        >
          <ImageUploadField
            label="Cover image"
            value={form.coverImage}
            folder="blog"
            onChange={set("coverImage")}
            onUploadError={(msg) => showToast(msg, "error")}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field
              label="Title (EN)"
              required
              value={form.title_en}
              onChange={(v) => {
                set("title_en")(v);
                // Keep the slug in step with the title until the author edits
                // it, then leave their version alone.
                if (isNew && (!form.slug || form.slug === slugify(form.title_en))) {
                  set("slug")(slugify(v));
                }
              }}
              error={errors.title_en}
              dir="ltr"
            />
            <Field label="Title (AR)" value={form.title_ar} onChange={set("title_ar")} dir="rtl" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field
              label="URL slug"
              required
              value={form.slug}
              onChange={(v) => set("slug")(slugify(v))}
              error={errors.slug}
              hint={`Public URL: /blog/${form.slug || "..."}`}
              dir="ltr"
            />
            <Field
              label="Publish date"
              type="date"
              required
              value={form.date}
              onChange={set("date")}
              error={errors.date}
            />
            <SelectField
              label="Category"
              value={form.category}
              onChange={set("category")}
              options={CATEGORIES.map((c) => ({ value: c, label: c }))}
            />
          </div>

          <Field
            label="SEO keywords (comma-separated)"
            value={form.keywords}
            onChange={set("keywords")}
            placeholder="AI automation, software company Egypt"
            dir="ltr"
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <TextAreaField
              label="Excerpt (EN)"
              required
              rows={3}
              value={form.excerpt_en}
              onChange={set("excerpt_en")}
              error={errors.excerpt_en}
              hint="Shown on the blog index and as the meta description."
              dir="ltr"
            />
            <TextAreaField
              label="Excerpt (AR)"
              rows={3}
              value={form.excerpt_ar}
              onChange={set("excerpt_ar")}
              dir="rtl"
            />
          </div>

          <TextAreaField
            label="Content (EN)"
            required
            rows={14}
            value={form.content_en}
            onChange={set("content_en")}
            error={errors.content_en}
            hint="Blank lines separate paragraphs. Wrap a heading in ** to make it bold."
            dir="ltr"
          />
          <TextAreaField
            label="Content (AR)"
            rows={14}
            value={form.content_ar}
            onChange={set("content_ar")}
            dir="rtl"
          />

          <ToggleField
            label="Published"
            checked={form.published}
            onChange={set("published")}
            hint="Drafts stay invisible to visitors and are excluded from the sitemap."
          />

          <div className="flex items-center gap-3">
            <SaveButton
              pending={pending}
              label={form.published ? (isNew ? "Publish article" : "Save article") : "Save draft"}
            />
            <GhostButton onClick={close}>
              <X className="w-3.5 h-3.5" />
              <span>Discard</span>
            </GhostButton>
          </div>
        </EntityForm>
      )}
    </Panel>
  );
}
