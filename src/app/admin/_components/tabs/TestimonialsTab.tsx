"use client";

import { useMemo, useState } from "react";
import { CheckCircle, Edit3, EyeOff, Plus, Trash2, X } from "lucide-react";
import { deleteTestimonial, getTestimonials, saveTestimonial } from "@/lib/data-service";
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
  type ConfirmState,
  type ToastType,
} from "../ui";

type TestimonialForm = {
  id: string;
  author: string;
  company: string;
  text_en: string;
  text_ar: string;
  rating: number;
  photo: string;
  approved: boolean;
};

const emptyForm = (): TestimonialForm => ({
  id: "",
  author: "",
  company: "",
  text_en: "",
  text_ar: "",
  rating: 5,
  photo: "",
  approved: true,
});

/** Reviews submitted by visitors arrive with `approved: false`; admin-authored
 *  ones have no flag at all, which has always counted as approved. */
const isPending = (t: any) => t.approved === false;

export default function TestimonialsTab({
  testimonials,
  setTestimonials,
  showToast,
  askConfirm,
}: {
  testimonials: any[];
  setTestimonials: (next: any[]) => void;
  showToast: (msg: string, type?: ToastType) => void;
  askConfirm: (state: ConfirmState) => void;
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "pending" | "approved">("all");
  const [form, setForm] = useState<TestimonialForm | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const pendingCount = testimonials.filter(isPending).length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    // Pending reviews first — they are the ones that need a decision.
    const sorted = [...testimonials].sort((a, b) => Number(isPending(b)) - Number(isPending(a)));
    return sorted.filter((t) => {
      if (filter === "pending" && !isPending(t)) return false;
      if (filter === "approved" && isPending(t)) return false;
      if (!q) return true;
      return [t.author, t.company, t.text_en, t.text_ar]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [testimonials, search, filter]);

  const set = (key: keyof TestimonialForm) => (value: any) =>
    setForm((f) => (f ? { ...f, [key]: value } : f));

  const startAdd = () => {
    setForm(emptyForm());
    setIsNew(true);
    setErrors({});
  };

  const startEdit = (t: any) => {
    setForm({
      ...emptyForm(),
      ...t,
      rating: t.rating || 5,
      photo: t.photo || "",
      approved: t.approved !== false,
    });
    setIsNew(false);
    setErrors({});
  };

  const close = () => {
    setForm(null);
    setErrors({});
  };

  const refresh = async () => setTestimonials(await getTestimonials());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;

    const issues: Record<string, string> = {};
    if (form.author.trim().length < 2) issues.author = "Author name is required";
    if (form.text_en.trim().length < 10) issues.text_en = "Quote is too short";
    if (Object.keys(issues).length) {
      setErrors(issues);
      showToast("Please fix the highlighted fields", "error");
      return;
    }

    setPending(true);
    try {
      const id = form.id || `t_${Date.now()}`;
      await saveTestimonial(id, { ...form, id, rating: Number(form.rating) || 5 });
      await refresh();
      logAdminAction(isNew ? "create" : "update", "testimonial", id, form.author);
      showToast(isNew ? "Testimonial created ✓" : "Testimonial updated ✓");
      close();
    } catch (error) {
      console.error(error);
      showToast(`Could not save testimonial: ${(error as Error).message || "unknown error"}`, "error");
    } finally {
      setPending(false);
    }
  };

  const setApproval = async (t: any, approved: boolean) => {
    try {
      await saveTestimonial(t.id, { ...t, approved });
      await refresh();
      logAdminAction(approved ? "approve" : "update", "testimonial", t.id, t.author);
      showToast(approved ? "Review approved — now live ✓" : "Review hidden from the site", "info");
    } catch (error) {
      showToast(`Could not update review: ${(error as Error).message}`, "error");
    }
  };

  const handleDelete = (t: any) =>
    askConfirm({
      msg: "Delete this testimonial?",
      detail: `The review by "${t.author}" will be permanently removed.`,
      onConfirm: async () => {
        try {
          await deleteTestimonial(t.id);
          setTestimonials(testimonials.filter((x) => x.id !== t.id));
          logAdminAction("delete", "testimonial", t.id, t.author);
          showToast("Testimonial deleted", "info");
        } catch (error) {
          showToast(`Delete failed: ${(error as Error).message}`, "error");
        }
      },
    });

  return (
    <Panel>
      <PanelHeader
        title="Testimonials CMS"
        subtitle={
          pendingCount > 0
            ? `${testimonials.length} reviews · ${pendingCount} awaiting approval`
            : `${testimonials.length} reviews · all reviewed`
        }
        actions={
          !form && (
            <>
              <SearchInput value={search} onChange={setSearch} placeholder="Search reviews..." />
              <GhostButton tone="cyan" onClick={startAdd}>
                <Plus className="w-3.5 h-3.5" />
                <span>Add testimonial</span>
              </GhostButton>
            </>
          )
        }
      />

      {!form && (
        <div className="max-w-xs">
          <SelectField
            label="Approval state"
            value={filter}
            onChange={(v) => setFilter(v as "all" | "pending" | "approved")}
            options={[
              { value: "all", label: `All reviews (${testimonials.length})` },
              { value: "pending", label: `Pending approval (${pendingCount})` },
              { value: "approved", label: `Approved (${testimonials.length - pendingCount})` },
            ]}
          />
        </div>
      )}

      {!form ? (
        <EntityTable
          items={filtered}
          emptyLabel={testimonials.length === 0 ? "No testimonials yet" : "Nothing matches this filter"}
          emptyHint={
            testimonials.length === 0 ? "Reviews submitted from the public site land here first." : undefined
          }
          columns={[
            {
              header: "Photo",
              render: (t: any) =>
                t.photo ? (
                  <img src={t.photo} alt="" className="w-10 h-10 rounded-full object-cover border border-white/10" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/20 text-lg font-bold">
                    {t.author?.[0] || "?"}
                  </div>
                ),
            },
            { header: "Author", render: (t: any) => <span className="font-semibold text-white">{t.author}</span> },
            { header: "Company", render: (t: any) => <span className="text-white/60">{t.company || "—"}</span> },
            {
              header: "Rating",
              render: (t: any) => <span className="text-brand-cyan font-mono">{t.rating || 5}/5</span>,
              hideBelowLg: true,
            },
            {
              header: "Quote",
              render: (t: any) => (
                <span className="text-white/50 line-clamp-2 block max-w-xs">{t.text_en || t.text_ar}</span>
              ),
              hideBelowLg: true,
            },
            {
              header: "Status",
              render: (t: any) =>
                isPending(t) ? <Badge tone="amber">Pending</Badge> : <Badge tone="green">Live</Badge>,
            },
          ]}
          rowActions={(t: any) => (
            <>
              {isPending(t) ? (
                <IconButton label="Approve review" tone="green" onClick={() => setApproval(t, true)}>
                  <CheckCircle className="w-3.5 h-3.5" />
                </IconButton>
              ) : (
                <IconButton label="Hide review" onClick={() => setApproval(t, false)}>
                  <EyeOff className="w-3.5 h-3.5" />
                </IconButton>
              )}
              <IconButton label="Edit review" tone="cyan" onClick={() => startEdit(t)}>
                <Edit3 className="w-3.5 h-3.5" />
              </IconButton>
              <IconButton label="Delete review" tone="red" onClick={() => handleDelete(t)}>
                <Trash2 className="w-3.5 h-3.5" />
              </IconButton>
            </>
          )}
        />
      ) : (
        <EntityForm
          title={isNew ? "New testimonial" : `Edit: ${form.author || "testimonial"}`}
          onSubmit={handleSubmit}
          onCancel={close}
        >
          <ImageUploadField
            label="Author photo"
            value={form.photo}
            folder="testimonials"
            onChange={set("photo")}
            onUploadError={(msg) => showToast(msg, "error")}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field label="Author" required value={form.author} onChange={set("author")} error={errors.author} />
            <Field label="Company" value={form.company} onChange={set("company")} />
            <Field
              label="Rating (1-5)"
              type="number"
              min={1}
              max={5}
              value={form.rating}
              onChange={(v) => set("rating")(parseInt(v) || 5)}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <TextAreaField
              label="Quote (EN)"
              required
              rows={4}
              value={form.text_en}
              onChange={set("text_en")}
              error={errors.text_en}
              dir="ltr"
            />
            <TextAreaField label="Quote (AR)" rows={4} value={form.text_ar} onChange={set("text_ar")} dir="rtl" />
          </div>

          <SelectField
            label="Visibility"
            value={form.approved ? "approved" : "pending"}
            onChange={(v) => set("approved")(v === "approved")}
            options={[
              { value: "approved", label: "Approved — visible on the site" },
              { value: "pending", label: "Pending — hidden from the site" },
            ]}
          />

          <div className="flex items-center gap-3">
            <SaveButton pending={pending} label={isNew ? "Create testimonial" : "Save testimonial"} />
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
