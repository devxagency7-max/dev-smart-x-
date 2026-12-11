"use client";

import { useMemo, useState } from "react";
import { Edit3, Image as ImageIcon, Plus, Trash2, X } from "lucide-react";
import { deleteProduct, getProducts, saveProduct, type Product } from "@/lib/products-service";
import { fieldErrors, productSchema } from "@/lib/validation";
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
  joinList,
  splitList,
  type ConfirmState,
  type ToastType,
} from "../ui";

const STATUSES = ["Live", "Beta", "Coming Soon"] as const;

const STATUS_TONE: Record<string, "green" | "amber" | "purple"> = {
  Live: "green",
  Beta: "amber",
  "Coming Soon": "purple",
};

/** Card wash presets, so the public page keeps a coherent palette. */
const COLOR_PRESETS = [
  { value: "from-blue-600/20 to-cyan-500/10", label: "Blue / Cyan" },
  { value: "from-purple-600/20 to-blue-500/10", label: "Purple / Blue" },
  { value: "from-emerald-600/20 to-teal-500/10", label: "Emerald / Teal" },
  { value: "from-orange-600/20 to-amber-500/10", label: "Orange / Amber" },
  { value: "from-rose-600/20 to-pink-500/10", label: "Rose / Pink" },
];

type ProductForm = {
  id: string;
  name_en: string;
  name_ar: string;
  status: (typeof STATUSES)[number];
  desc_en: string;
  desc_ar: string;
  features_en: string;
  features_ar: string;
  tech: string;
  image: string;
  demo: string;
  color: string;
  order: number;
};

const emptyForm = (): ProductForm => ({
  id: "",
  name_en: "",
  name_ar: "",
  status: "Live",
  desc_en: "",
  desc_ar: "",
  features_en: "",
  features_ar: "",
  tech: "",
  image: "",
  demo: "",
  color: COLOR_PRESETS[0].value,
  order: 0,
});

export default function ProductsTab({
  products,
  setProducts,
  showToast,
  askConfirm,
}: {
  products: Product[];
  setProducts: (next: Product[]) => void;
  showToast: (msg: string, type?: ToastType) => void;
  askConfirm: (state: ConfirmState) => void;
}) {
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<ProductForm | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const sorted = [...products].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
    if (!q) return sorted;
    return sorted.filter((p) =>
      [p.name_en, p.name_ar, p.status, joinList(p.tech)]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [products, search]);

  const set = (key: keyof ProductForm) => (value: any) =>
    setForm((f) => (f ? { ...f, [key]: value } : f));

  const startAdd = () => {
    setForm({ ...emptyForm(), order: products.length + 1 });
    setIsNew(true);
    setErrors({});
  };

  const startEdit = (product: Product) => {
    setForm({
      ...emptyForm(),
      ...product,
      features_en: joinList(product.features_en),
      features_ar: joinList(product.features_ar),
      tech: joinList(product.tech),
      demo: product.demo || "",
      color: product.color || COLOR_PRESETS[0].value,
      order: product.order ?? products.length + 1,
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

    const parsed = productSchema.safeParse({
      ...form,
      features_en: splitList(form.features_en),
      features_ar: splitList(form.features_ar),
      tech: splitList(form.tech),
      order: Number(form.order) || products.length + 1,
    });

    if (!parsed.success) {
      const issues = fieldErrors(parsed.error);
      setErrors(issues);
      showToast(`Please fix ${Object.keys(issues).length} field(s)`, "error");
      return;
    }

    setPending(true);
    try {
      const id =
        form.id ||
        form.name_en
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "")
          .slice(0, 40) ||
        `prod_${Date.now()}`;
      await saveProduct(id, { ...parsed.data, color: form.color, id } as Partial<Product>);
      setProducts(await getProducts());
      logAdminAction(isNew ? "create" : "update", "product", id, form.name_en);
      showToast(isNew ? "Product created ✓" : "Product updated ✓");
      close();
    } catch (error) {
      console.error(error);
      showToast(`Could not save product: ${(error as Error).message || "unknown error"}`, "error");
    } finally {
      setPending(false);
    }
  };

  const handleDelete = (product: Product) =>
    askConfirm({
      msg: "Delete this product?",
      detail: `"${product.name_en}" will be removed from the products page.`,
      onConfirm: async () => {
        try {
          await deleteProduct(product.id);
          setProducts(products.filter((p) => p.id !== product.id));
          logAdminAction("delete", "product", product.id, product.name_en);
          showToast("Product deleted", "info");
        } catch (error) {
          showToast(`Delete failed: ${(error as Error).message}`, "error");
        }
      },
    });

  return (
    <Panel>
      <PanelHeader
        title="Products CMS"
        subtitle={`${products.length} products · ${products.filter((p) => p.status === "Live").length} live`}
        actions={
          !form && (
            <>
              <SearchInput value={search} onChange={setSearch} placeholder="Search products..." />
              <GhostButton tone="cyan" onClick={startAdd}>
                <Plus className="w-3.5 h-3.5" />
                <span>Add product</span>
              </GhostButton>
            </>
          )
        }
      />

      {!form ? (
        <EntityTable
          items={filtered}
          emptyLabel={products.length === 0 ? "No products yet" : "No products match this search"}
          columns={[
            {
              header: "Image",
              render: (p) =>
                p.image ? (
                  <img src={p.image} alt="" className="w-10 h-10 rounded object-cover border border-white/10" />
                ) : (
                  <div className="w-10 h-10 rounded bg-white/5 flex items-center justify-center">
                    <ImageIcon className="w-4 h-4 text-white/20" />
                  </div>
                ),
            },
            { header: "Order", render: (p) => <span className="text-white/50 font-mono">{p.order ?? "—"}</span> },
            { header: "Name", render: (p) => <span className="font-semibold text-white">{p.name_en}</span> },
            {
              header: "Status",
              render: (p) => <Badge tone={STATUS_TONE[p.status] || "neutral"}>{p.status}</Badge>,
            },
            {
              header: "Stack",
              render: (p) => <span className="text-white/50">{(p.tech || []).slice(0, 3).join(", ") || "—"}</span>,
              hideBelowLg: true,
            },
          ]}
          rowActions={(p) => (
            <>
              <IconButton label="Edit product" tone="cyan" onClick={() => startEdit(p)}>
                <Edit3 className="w-3.5 h-3.5" />
              </IconButton>
              <IconButton label="Delete product" tone="red" onClick={() => handleDelete(p)}>
                <Trash2 className="w-3.5 h-3.5" />
              </IconButton>
            </>
          )}
        />
      ) : (
        <EntityForm
          title={isNew ? "New product" : `Edit: ${form.name_en || "product"}`}
          onSubmit={handleSubmit}
          onCancel={close}
        >
          <ImageUploadField
            label="Product screenshot"
            value={form.image}
            folder="products"
            onChange={set("image")}
            onUploadError={(msg) => showToast(msg, "error")}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field
              label="Name (EN)"
              required
              value={form.name_en}
              onChange={set("name_en")}
              error={errors.name_en}
              dir="ltr"
            />
            <Field label="Name (AR)" value={form.name_ar} onChange={set("name_ar")} dir="rtl" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <SelectField
              label="Status"
              value={form.status}
              onChange={(v) => set("status")(v)}
              options={STATUSES.map((s) => ({ value: s, label: s }))}
            />
            <Field
              label="Demo URL"
              value={form.demo}
              onChange={set("demo")}
              error={errors.demo}
              placeholder="https://..."
              hint="Leave empty to hide the demo button."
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

          <SelectField
            label="Card colour"
            value={form.color}
            onChange={set("color")}
            options={COLOR_PRESETS}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <TextAreaField
              label="Description (EN)"
              required
              rows={4}
              value={form.desc_en}
              onChange={set("desc_en")}
              error={errors.desc_en}
              dir="ltr"
            />
            <TextAreaField label="Description (AR)" rows={4} value={form.desc_ar} onChange={set("desc_ar")} dir="rtl" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <TextAreaField
              label="Features (EN, comma-separated)"
              rows={3}
              value={form.features_en}
              onChange={set("features_en")}
              dir="ltr"
            />
            <TextAreaField
              label="Features (AR, comma-separated)"
              rows={3}
              value={form.features_ar}
              onChange={set("features_ar")}
              dir="rtl"
            />
          </div>

          <Field
            label="Tech stack (comma-separated)"
            value={form.tech}
            onChange={set("tech")}
            placeholder="Next.js, Python, PostgreSQL"
            dir="ltr"
          />

          <div className="flex items-center gap-3">
            <SaveButton pending={pending} label={isNew ? "Create product" : "Save product"} />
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
