"use client";

import { useMemo, useState } from "react";
import { Edit3, Plus, Trash2, X } from "lucide-react";
import { deleteClient, getClients, saveClient } from "@/lib/data-service";
import { logAdminAction } from "@/lib/audit-log";
import { EntityForm, EntityTable } from "../EntityTable";
import {
  Field,
  GhostButton,
  IconButton,
  ImageUploadField,
  Panel,
  PanelHeader,
  SaveButton,
  SearchInput,
  TextAreaField,
  type ConfirmState,
  type ToastType,
} from "../ui";

type ClientForm = {
  id: string;
  name: string;
  industry: string;
  logo: string;
  location: string;
  since: string;
  tagline_en: string;
  tagline_ar: string;
  website: string;
  linkedin: string;
  whatsapp: string;
  description_en: string;
  description_ar: string;
  projectOverview_en: string;
  projectOverview_ar: string;
  projectStart: string;
  projectEnd: string;
  services_en: string;
  services_ar: string;
  technologies: string;
  employees: string;
  growth: string;
  satisfaction: string;
  projectJourney_en: string;
  projectJourney_ar: string;
};

const emptyForm = (): ClientForm => ({
  id: "",
  name: "",
  industry: "",
  logo: "",
  location: "",
  since: "",
  tagline_en: "",
  tagline_ar: "",
  website: "",
  linkedin: "",
  whatsapp: "",
  description_en: "",
  description_ar: "",
  projectOverview_en: "",
  projectOverview_ar: "",
  projectStart: "",
  projectEnd: "",
  services_en: "",
  services_ar: "",
  technologies: "",
  employees: "",
  growth: "",
  satisfaction: "",
  projectJourney_en: "",
  projectJourney_ar: "",
});

export default function ClientsTab({
  clients,
  setClients,
  showToast,
  askConfirm,
}: {
  clients: any[];
  setClients: (next: any[]) => void;
  showToast: (msg: string, type?: ToastType) => void;
  askConfirm: (state: ConfirmState) => void;
}) {
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<ClientForm | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter((c) =>
      [c.name, c.industry, c.location, c.tagline_en]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [clients, search]);

  const set = (key: keyof ClientForm) => (value: any) =>
    setForm((f) => (f ? { ...f, [key]: value } : f));

  const startAdd = () => {
    setForm(emptyForm());
    setIsNew(true);
    setErrors({});
  };

  const startEdit = (client: any) => {
    setForm({ ...emptyForm(), ...client });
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
    if (!form.name.trim()) issues.name = "Client name is required";
    for (const key of ["website", "linkedin"] as const) {
      if (form[key] && !/^https?:\/\//i.test(form[key])) {
        issues[key] = "Must start with http:// or https://";
      }
    }
    if (form.projectStart && form.projectEnd && form.projectEnd < form.projectStart) {
      issues.projectEnd = "End date cannot be before the start date";
    }
    if (Object.keys(issues).length) {
      setErrors(issues);
      showToast("Please fix the highlighted fields", "error");
      return;
    }

    setPending(true);
    try {
      const id = form.id || `c_${Date.now()}`;
      await saveClient(id, { ...form, id });
      setClients(await getClients());
      logAdminAction(isNew ? "create" : "update", "client", id, form.name);
      showToast(isNew ? "Client created ✓" : "Client updated ✓");
      close();
    } catch (error) {
      console.error(error);
      showToast(`Could not save client: ${(error as Error).message || "unknown error"}`, "error");
    } finally {
      setPending(false);
    }
  };

  const handleDelete = (client: any) =>
    askConfirm({
      msg: "Delete this client?",
      detail: `"${client.name}" and its case-study page will be removed.`,
      onConfirm: async () => {
        try {
          await deleteClient(client.id);
          setClients(clients.filter((c) => c.id !== client.id));
          logAdminAction("delete", "client", client.id, client.name);
          showToast("Client deleted", "info");
        } catch (error) {
          showToast(`Delete failed: ${(error as Error).message}`, "error");
        }
      },
    });

  return (
    <Panel>
      <PanelHeader
        title="Clients CMS"
        subtitle={`${clients.length} clients`}
        actions={
          !form && (
            <>
              <SearchInput value={search} onChange={setSearch} placeholder="Search clients..." />
              <GhostButton tone="cyan" onClick={startAdd}>
                <Plus className="w-3.5 h-3.5" />
                <span>Add client</span>
              </GhostButton>
            </>
          )
        }
      />

      {!form ? (
        <EntityTable
          items={filtered}
          emptyLabel={clients.length === 0 ? "No clients yet" : "No clients match this search"}
          columns={[
            {
              header: "Logo",
              render: (c: any) =>
                c.logo ? (
                  <img src={c.logo} alt="" className="w-10 h-10 rounded-full object-cover border border-white/10" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/20 text-lg font-bold">
                    {c.name?.[0] || "?"}
                  </div>
                ),
            },
            { header: "Name", render: (c: any) => <span className="font-semibold text-white">{c.name}</span> },
            { header: "Industry", render: (c: any) => <span className="text-brand-cyan font-mono">{c.industry || "—"}</span> },
            { header: "Location", render: (c: any) => <span className="text-white/60">{c.location || "—"}</span>, hideBelowLg: true },
            { header: "Since", render: (c: any) => <span className="text-white/60">{c.since || "—"}</span>, hideBelowLg: true },
          ]}
          rowActions={(c: any) => (
            <>
              <IconButton label="Edit client" tone="cyan" onClick={() => startEdit(c)}>
                <Edit3 className="w-3.5 h-3.5" />
              </IconButton>
              <IconButton label="Delete client" tone="red" onClick={() => handleDelete(c)}>
                <Trash2 className="w-3.5 h-3.5" />
              </IconButton>
            </>
          )}
        />
      ) : (
        <EntityForm
          title={isNew ? "New client" : `Edit: ${form.name || "client"}`}
          onSubmit={handleSubmit}
          onCancel={close}
        >
          <ImageUploadField
            label="Client logo / photo"
            value={form.logo}
            folder="clients"
            onChange={set("logo")}
            onUploadError={(msg) => showToast(msg, "error")}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Client name" required value={form.name} onChange={set("name")} error={errors.name} />
            <Field label="Industry" value={form.industry} onChange={set("industry")} />
            <Field label="Location" value={form.location} onChange={set("location")} />
            <Field label="Client since" value={form.since} onChange={set("since")} placeholder="2024" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Tagline (EN)" value={form.tagline_en} onChange={set("tagline_en")} dir="ltr" />
            <Field label="Tagline (AR)" value={form.tagline_ar} onChange={set("tagline_ar")} dir="rtl" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field
              label="Website"
              value={form.website}
              onChange={set("website")}
              error={errors.website}
              placeholder="https://..."
              dir="ltr"
            />
            <Field
              label="LinkedIn"
              value={form.linkedin}
              onChange={set("linkedin")}
              error={errors.linkedin}
              placeholder="https://linkedin.com/..."
              dir="ltr"
            />
            <Field
              label="WhatsApp"
              value={form.whatsapp}
              onChange={set("whatsapp")}
              placeholder="201XXXXXXXXX"
              dir="ltr"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <TextAreaField label="Short description (EN)" rows={2} value={form.description_en} onChange={set("description_en")} dir="ltr" />
            <TextAreaField label="Short description (AR)" rows={2} value={form.description_ar} onChange={set("description_ar")} dir="rtl" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <TextAreaField label="Project overview (EN)" rows={3} value={form.projectOverview_en} onChange={set("projectOverview_en")} dir="ltr" />
            <TextAreaField label="Project overview (AR)" rows={3} value={form.projectOverview_ar} onChange={set("projectOverview_ar")} dir="rtl" />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <Field label="Project start" type="date" value={form.projectStart} onChange={set("projectStart")} />
            <Field
              label="Project end"
              type="date"
              value={form.projectEnd}
              onChange={set("projectEnd")}
              error={errors.projectEnd}
            />
            <Field label="Team size" value={form.employees} onChange={set("employees")} placeholder="240+" />
            <Field label="Business growth" value={form.growth} onChange={set("growth")} placeholder="+180%" />
            <Field label="Satisfaction" value={form.satisfaction} onChange={set("satisfaction")} placeholder="98%" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Field
              label="Services provided (EN, comma-separated)"
              value={form.services_en}
              onChange={set("services_en")}
              placeholder="AI Strategy, Custom Development, Support"
              dir="ltr"
            />
            <Field
              label="Services provided (AR, comma-separated)"
              value={form.services_ar}
              onChange={set("services_ar")}
              dir="rtl"
            />
          </div>

          <Field
            label="Technologies used (comma-separated)"
            value={form.technologies}
            onChange={set("technologies")}
            placeholder="AI, Next.js, Laravel, Firebase"
            dir="ltr"
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <TextAreaField
              label="Project journey — full story (EN)"
              rows={5}
              value={form.projectJourney_en}
              onChange={set("projectJourney_en")}
              placeholder="The challenge, the solution we built, the impact, the results..."
              dir="ltr"
            />
            <TextAreaField
              label="Project journey — full story (AR)"
              rows={5}
              value={form.projectJourney_ar}
              onChange={set("projectJourney_ar")}
              dir="rtl"
            />
          </div>

          <div className="flex items-center gap-3">
            <SaveButton pending={pending} label={isNew ? "Create client" : "Save client"} />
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
