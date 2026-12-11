"use client";

import { useMemo, useState } from "react";
import { Edit3, Image as ImageIcon, Plus, Trash2, X } from "lucide-react";
import { deleteProject, getProjects, saveProject } from "@/lib/data-service";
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

const CATEGORIES = ["AI Solutions", "Web Platforms", "Mobile Apps", "ERP & Enterprise", "Automation"];

type ProjectForm = {
  id: string;
  title_en: string;
  title_ar: string;
  description_en: string;
  description_ar: string;
  category: string;
  client: string;
  year: string;
  url: string;
  technologies: string;
  impact_en: string;
  impact_ar: string;
  images: string[];
  featured: boolean;
  order: number;
};

const emptyForm = (): ProjectForm => ({
  id: "",
  title_en: "",
  title_ar: "",
  description_en: "",
  description_ar: "",
  category: CATEGORIES[0],
  client: "",
  year: String(new Date().getFullYear()),
  url: "",
  technologies: "",
  impact_en: "",
  impact_ar: "",
  images: [],
  featured: false,
  order: 0,
});

/**
 * Multi-image editor.
 *
 * The old form exposed a single "cover image" field and saved
 * `images: [image]`, which silently discarded the rest of the gallery every
 * time a project was edited. The whole array is editable here instead.
 */
function GalleryField({
  images,
  onChange,
  onUploadError,
}: {
  images: string[];
  onChange: (next: string[]) => void;
  onUploadError: (msg: string) => void;
}) {
  const replaceAt = (index: number, url: string) => {
    const next = [...images];
    if (url) next[index] = url;
    else next.splice(index, 1);
    onChange(next);
  };

  return (
    <div className="flex flex-col gap-3">
      <span className="font-syne text-[10px] text-white/50 uppercase tracking-wider font-semibold">
        Gallery — the first image is the cover
      </span>

      {images.length === 0 && (
        <p className="text-white/30 text-[11px] font-dm-sans flex items-center gap-1.5">
          <ImageIcon className="w-3.5 h-3.5" />
          No images yet.
        </p>
      )}

      <div className="flex flex-col gap-3">
        {images.map((url, index) => (
          <div key={`${url}-${index}`} className="flex items-center gap-3">
            <Badge tone={index === 0 ? "cyan" : "neutral"}>{index === 0 ? "Cover" : `#${index + 1}`}</Badge>
            <div className="flex-1 min-w-0">
              <ImageUploadField
                label={`Image ${index + 1}`}
                value={url}
                folder="projects"
                onChange={(next) => replaceAt(index, next)}
                onUploadError={onUploadError}
              />
            </div>
            {index > 0 && (
              <IconButton
                label={`Move image ${index + 1} up`}
                onClick={() => {
                  const next = [...images];
                  [next[index - 1], next[index]] = [next[index], next[index - 1]];
                  onChange(next);
                }}
              >
                <span className="text-xs font-bold px-0.5">↑</span>
              </IconButton>
            )}
          </div>
        ))}
      </div>

      <GhostButton onClick={() => onChange([...images, ""])}>
        <Plus className="w-3.5 h-3.5" />
        <span>Add image slot</span>
      </GhostButton>
    </div>
  );
}

export default function ProjectsTab({
  projects,
  setProjects,
  showToast,
  askConfirm,
}: {
  projects: any[];
  setProjects: (next: any[]) => void;
  showToast: (msg: string, type?: ToastType) => void;
  askConfirm: (state: ConfirmState) => void;
}) {
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<ProjectForm | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const sorted = [...projects].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
    if (!q) return sorted;
    return sorted.filter((p) =>
      [p.title_en, p.title_ar, p.client, p.category, joinList(p.technologies)]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [projects, search]);

  const set = (key: keyof ProjectForm) => (value: any) =>
    setForm((f) => (f ? { ...f, [key]: value } : f));

  const startAdd = () => {
    setForm({ ...emptyForm(), order: projects.length + 1 });
    setIsNew(true);
    setErrors({});
  };

  const startEdit = (project: any) => {
    setForm({
      ...emptyForm(),
      ...project,
      technologies: joinList(project.technologies),
      impact_en: joinList(project.impact_en),
      impact_ar: joinList(project.impact_ar),
      images: Array.isArray(project.images)
        ? project.images.filter(Boolean)
        : project.image
          ? [project.image]
          : [],
      featured: !!project.featured,
      order: project.order ?? 0,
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

    const issues: Record<string, string> = {};
    if (form.title_en.trim().length < 2) issues.title_en = "English title is required";
    if (form.description_en.trim().length < 10) issues.description_en = "English description is too short";
    if (!form.client.trim()) issues.client = "Client name is required";
    if (form.url && !/^https?:\/\//i.test(form.url)) issues.url = "Must start with http:// or https://";
    if (Object.keys(issues).length) {
      setErrors(issues);
      showToast("Please fix the highlighted fields", "error");
      return;
    }

    setPending(true);
    try {
      const id = form.id || `proj_${Date.now()}`;
      const images = form.images.filter(Boolean);
      await saveProject(id, {
        ...form,
        id,
        images,
        image: images[0] || "",
        technologies: splitList(form.technologies),
        impact_en: splitList(form.impact_en),
        impact_ar: splitList(form.impact_ar),
        order: Number(form.order) || projects.length + 1,
      });
      setProjects(await getProjects());
      logAdminAction(isNew ? "create" : "update", "project", id, form.title_en);
      showToast(isNew ? "Project created ✓" : "Project updated ✓");
      close();
    } catch (error) {
      console.error(error);
      showToast(`Could not save project: ${(error as Error).message || "unknown error"}`, "error");
    } finally {
      setPending(false);
    }
  };

  const handleDelete = (project: any) =>
    askConfirm({
      msg: "Delete this project?",
      detail: `"${project.title_en}" will be removed from the portfolio immediately.`,
      onConfirm: async () => {
        try {
          await deleteProject(project.id);
          setProjects(projects.filter((p) => p.id !== project.id));
          logAdminAction("delete", "project", project.id, project.title_en);
          showToast("Project deleted", "info");
        } catch (error) {
          showToast(`Delete failed: ${(error as Error).message}`, "error");
        }
      },
    });

  return (
    <Panel>
      <PanelHeader
        title="Projects CMS"
        subtitle={`${projects.length} projects · ${projects.filter((p) => p.featured).length} featured`}
        actions={
          !form && (
            <>
              <SearchInput value={search} onChange={setSearch} placeholder="Search projects..." />
              <GhostButton tone="cyan" onClick={startAdd}>
                <Plus className="w-3.5 h-3.5" />
                <span>Add project</span>
              </GhostButton>
            </>
          )
        }
      />

      {!form ? (
        <EntityTable
          items={filtered}
          emptyLabel={projects.length === 0 ? "No projects yet" : "No projects match this search"}
          emptyHint={projects.length === 0 ? "Add your first case study to fill the portfolio page." : undefined}
          columns={[
            {
              header: "Cover",
              render: (p: any) =>
                p.image || p.images?.[0] ? (
                  <img
                    src={p.image || p.images[0]}
                    alt=""
                    className="w-10 h-10 rounded object-cover border border-white/10"
                  />
                ) : (
                  <div className="w-10 h-10 rounded bg-white/5 flex items-center justify-center">
                    <ImageIcon className="w-4 h-4 text-white/20" />
                  </div>
                ),
            },
            {
              header: "Title",
              render: (p: any) => (
                <div className="flex flex-col gap-1">
                  <span className="font-semibold text-white">{p.title_en}</span>
                  {p.featured && <Badge tone="amber">Featured</Badge>}
                </div>
              ),
            },
            { header: "Category", render: (p: any) => <span className="text-brand-cyan font-mono">{p.category}</span> },
            { header: "Client", render: (p: any) => <span className="text-white/60">{p.client}</span>, hideBelowLg: true },
            { header: "Year", render: (p: any) => <span className="text-white/50 font-mono">{p.year || "—"}</span>, hideBelowLg: true },
            {
              header: "Images",
              render: (p: any) => <span className="text-white/50 font-mono">{p.images?.length || 0}</span>,
              hideBelowLg: true,
            },
          ]}
          rowActions={(p: any) => (
            <>
              <IconButton label="Edit project" tone="cyan" onClick={() => startEdit(p)}>
                <Edit3 className="w-3.5 h-3.5" />
              </IconButton>
              <IconButton label="Delete project" tone="red" onClick={() => handleDelete(p)}>
                <Trash2 className="w-3.5 h-3.5" />
              </IconButton>
            </>
          )}
        />
      ) : (
        <EntityForm
          title={isNew ? "New project" : `Edit: ${form.title_en || "project"}`}
          onSubmit={handleSubmit}
          onCancel={close}
        >
          <GalleryField
            images={form.images}
            onChange={set("images")}
            onUploadError={(msg) => showToast(msg, "error")}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field
              label="Title (EN)"
              required
              value={form.title_en}
              onChange={set("title_en")}
              error={errors.title_en}
              dir="ltr"
            />
            <Field label="Title (AR)" value={form.title_ar} onChange={set("title_ar")} dir="rtl" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SelectField
              label="Category"
              value={form.category}
              onChange={set("category")}
              options={CATEGORIES.map((c) => ({ value: c, label: c }))}
            />
            <Field
              label="Client name"
              required
              value={form.client}
              onChange={set("client")}
              error={errors.client}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field label="Year" value={form.year} onChange={set("year")} dir="ltr" />
            <Field
              label="Live URL"
              value={form.url}
              onChange={set("url")}
              error={errors.url}
              placeholder="https://..."
              dir="ltr"
            />
            <Field
              label="Display order"
              type="number"
              min={1}
              value={form.order || ""}
              onChange={(v) => set("order")(parseInt(v) || 0)}
            />
          </div>

          <Field
            label="Technologies (comma-separated)"
            value={form.technologies}
            onChange={set("technologies")}
            placeholder="Next.js, Python, Llama-3"
            dir="ltr"
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <TextAreaField
              label="Description (EN)"
              required
              rows={4}
              value={form.description_en}
              onChange={set("description_en")}
              error={errors.description_en}
              dir="ltr"
            />
            <TextAreaField
              label="Description (AR)"
              rows={4}
              value={form.description_ar}
              onChange={set("description_ar")}
              dir="rtl"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <TextAreaField
              label="Impact highlights (EN, comma-separated)"
              rows={3}
              value={form.impact_en}
              onChange={set("impact_en")}
              placeholder="90% faster audits, Zero data leaks"
              hint="Rendered as the results list on the project page."
              dir="ltr"
            />
            <TextAreaField
              label="Impact highlights (AR, comma-separated)"
              rows={3}
              value={form.impact_ar}
              onChange={set("impact_ar")}
              dir="rtl"
            />
          </div>

          <ToggleField
            label="Feature this project"
            checked={form.featured}
            onChange={set("featured")}
            hint="Featured projects lead the homepage portfolio section."
          />

          <div className="flex items-center gap-3">
            <SaveButton pending={pending} label={isNew ? "Create project" : "Save project"} />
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
