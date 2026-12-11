"use client";

import { useMemo, useState } from "react";
import { Edit3, Plus, Trash2, X } from "lucide-react";
import { deleteService, getServices, saveService } from "@/lib/data-service";
import { logAdminAction } from "@/lib/audit-log";
import { EntityForm, EntityTable } from "../EntityTable";
import {
  Field,
  GhostButton,
  IconButton,
  Panel,
  PanelHeader,
  SaveButton,
  SearchInput,
  TextAreaField,
  joinList,
  splitList,
  type ConfirmState,
  type ToastType,
} from "../ui";

type ServiceForm = {
  id: string;
  title_en: string;
  title_ar: string;
  description_en: string;
  description_ar: string;
  icon: string;
  features_en: string;
  features_ar: string;
  order: number;
};

const emptyForm = (): ServiceForm => ({
  id: "",
  title_en: "",
  title_ar: "",
  description_en: "",
  description_ar: "",
  icon: "Cpu",
  features_en: "",
  features_ar: "",
  order: 0,
});

export default function ServicesTab({
  services,
  setServices,
  showToast,
  askConfirm,
}: {
  services: any[];
  setServices: (next: any[]) => void;
  showToast: (msg: string, type?: ToastType) => void;
  askConfirm: (state: ConfirmState) => void;
}) {
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<ServiceForm | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const sorted = [...services].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
    if (!q) return sorted;
    return sorted.filter((s) =>
      [s.title_en, s.title_ar, s.icon, joinList(s.features_en)]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [services, search]);

  const set = (key: keyof ServiceForm) => (value: any) =>
    setForm((f) => (f ? { ...f, [key]: value } : f));

  const startAdd = () => {
    setForm({ ...emptyForm(), order: services.length + 1 });
    setIsNew(true);
    setErrors({});
  };

  const startEdit = (service: any) => {
    setForm({
      ...emptyForm(),
      ...service,
      features_en: joinList(service.features_en),
      features_ar: joinList(service.features_ar),
      order: service.order ?? services.length + 1,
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
    if (!form.icon.trim()) issues.icon = "An icon name is required";
    if (Object.keys(issues).length) {
      setErrors(issues);
      showToast("Please fix the highlighted fields", "error");
      return;
    }

    setPending(true);
    try {
      const id = form.id || `svc_${Date.now()}`;
      await saveService(id, {
        ...form,
        id,
        order: Number(form.order) || services.length + 1,
        features_en: splitList(form.features_en),
        features_ar: splitList(form.features_ar),
      });
      setServices(await getServices());
      logAdminAction(isNew ? "create" : "update", "service", id, form.title_en);
      showToast(isNew ? "Service created ✓" : "Service updated ✓");
      close();
    } catch (error) {
      console.error(error);
      showToast(`Could not save service: ${(error as Error).message || "unknown error"}`, "error");
    } finally {
      setPending(false);
    }
  };

  const handleDelete = (service: any) =>
    askConfirm({
      msg: "Delete this service?",
      detail: `"${service.title_en}" will disappear from the services page.`,
      onConfirm: async () => {
        try {
          await deleteService(service.id);
          setServices(services.filter((s) => s.id !== service.id));
          logAdminAction("delete", "service", service.id, service.title_en);
          showToast("Service deleted", "info");
        } catch (error) {
          showToast(`Delete failed: ${(error as Error).message}`, "error");
        }
      },
    });

  return (
    <Panel>
      <PanelHeader
        title="Services CMS"
        subtitle={`${services.length} services`}
        actions={
          !form && (
            <>
              <SearchInput value={search} onChange={setSearch} placeholder="Search services..." />
              <GhostButton tone="cyan" onClick={startAdd}>
                <Plus className="w-3.5 h-3.5" />
                <span>Add service</span>
              </GhostButton>
            </>
          )
        }
      />

      {!form ? (
        <EntityTable
          items={filtered}
          emptyLabel={services.length === 0 ? "No services yet" : "No services match this search"}
          columns={[
            { header: "Order", render: (s: any) => <span className="text-white/50 font-mono">{s.order ?? "—"}</span> },
            { header: "Icon", render: (s: any) => <span className="text-brand-cyan font-mono">{s.icon || "Cpu"}</span> },
            { header: "Title", render: (s: any) => <span className="font-semibold text-white">{s.title_en}</span> },
            {
              header: "Features",
              render: (s: any) => (
                <span className="text-white/50">{(s.features_en || []).slice(0, 2).join(", ") || "—"}</span>
              ),
              hideBelowLg: true,
            },
          ]}
          rowActions={(s: any) => (
            <>
              <IconButton label="Edit service" tone="cyan" onClick={() => startEdit(s)}>
                <Edit3 className="w-3.5 h-3.5" />
              </IconButton>
              <IconButton label="Delete service" tone="red" onClick={() => handleDelete(s)}>
                <Trash2 className="w-3.5 h-3.5" />
              </IconButton>
            </>
          )}
        />
      ) : (
        <EntityForm
          title={isNew ? "New service" : `Edit: ${form.title_en || "service"}`}
          onSubmit={handleSubmit}
          onCancel={close}
        >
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
            <Field
              label="Lucide icon name"
              required
              value={form.icon}
              onChange={set("icon")}
              error={errors.icon}
              hint="Any icon from lucide.dev — e.g. Cpu, Eye, Server, GitMerge."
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

          <div className="flex items-center gap-3">
            <SaveButton pending={pending} label={isNew ? "Create service" : "Save service"} />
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
