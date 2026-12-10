"use client";

import { useMemo, useState } from "react";
import { Edit3, Link2, Plus, Trash2, X } from "lucide-react";
import { deleteTeam, getTeam, saveTeam } from "@/lib/data-service";
import { logAdminAction } from "@/lib/audit-log";
import { EntityForm } from "../EntityTable";
import {
  EmptyState,
  Field,
  GhostButton,
  IconButton,
  ImageUploadField,
  Panel,
  PanelHeader,
  SaveButton,
  SearchInput,
  type ConfirmState,
  type ToastType,
} from "../ui";

type MemberForm = {
  id: string;
  name_en: string;
  name_ar: string;
  role_en: string;
  role_ar: string;
  photo: string;
  linkedin: string;
  order: number;
};

const emptyForm = (): MemberForm => ({
  id: "",
  name_en: "",
  name_ar: "",
  role_en: "",
  role_ar: "",
  photo: "",
  linkedin: "",
  order: 0,
});

export default function TeamTab({
  team,
  setTeam,
  showToast,
  askConfirm,
}: {
  team: any[];
  setTeam: (next: any[]) => void;
  showToast: (msg: string, type?: ToastType) => void;
  askConfirm: (state: ConfirmState) => void;
}) {
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<MemberForm | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const sorted = [...team].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
    if (!q) return sorted;
    return sorted.filter((m) =>
      [m.name_en, m.name_ar, m.role_en, m.role_ar]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [team, search]);

  const set = (key: keyof MemberForm) => (value: any) =>
    setForm((f) => (f ? { ...f, [key]: value } : f));

  const startAdd = () => {
    setForm({ ...emptyForm(), order: team.length + 1 });
    setIsNew(true);
    setErrors({});
  };

  const startEdit = (member: any) => {
    setForm({ ...emptyForm(), ...member, order: member.order ?? team.length + 1 });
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
    if (form.name_en.trim().length < 2) issues.name_en = "English name is required";
    if (!form.role_en.trim()) issues.role_en = "English role is required";
    if (form.linkedin && !/^https?:\/\//i.test(form.linkedin)) {
      issues.linkedin = "Must start with http:// or https://";
    }
    if (Object.keys(issues).length) {
      setErrors(issues);
      showToast("Please fix the highlighted fields", "error");
      return;
    }

    setPending(true);
    try {
      const id = form.id || `m_${Date.now()}`;
      await saveTeam(id, { ...form, id, order: Number(form.order) || team.length + 1 });
      setTeam(await getTeam());
      logAdminAction(isNew ? "create" : "update", "team", id, form.name_en);
      showToast(isNew ? "Member added ✓" : "Member updated ✓");
      close();
    } catch (error) {
      console.error(error);
      showToast(`Could not save member: ${(error as Error).message || "unknown error"}`, "error");
    } finally {
      setPending(false);
    }
  };

  const handleDelete = (member: any) =>
    askConfirm({
      msg: "Remove this team member?",
      detail: `"${member.name_en}" will no longer appear on the about page.`,
      onConfirm: async () => {
        try {
          await deleteTeam(member.id);
          setTeam(team.filter((m) => m.id !== member.id));
          logAdminAction("delete", "team", member.id, member.name_en);
          showToast("Member removed", "info");
        } catch (error) {
          showToast(`Delete failed: ${(error as Error).message}`, "error");
        }
      },
    });

  return (
    <Panel>
      <PanelHeader
        title="Our Team"
        subtitle={`${team.length} members`}
        actions={
          !form && (
            <>
              <SearchInput value={search} onChange={setSearch} placeholder="Search team..." />
              <GhostButton tone="cyan" onClick={startAdd}>
                <Plus className="w-3.5 h-3.5" />
                <span>Add member</span>
              </GhostButton>
            </>
          )
        }
      />

      {!form ? (
        filtered.length === 0 ? (
          <EmptyState
            label={team.length === 0 ? "No team members yet" : "No members match this search"}
            hint={team.length === 0 ? "Added members appear on the about page in display order." : undefined}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filtered.map((m) => (
              <div
                key={m.id}
                className="flex items-center gap-4 p-4 rounded-2xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.02] transition-colors"
              >
                {m.photo ? (
                  <img
                    src={m.photo}
                    alt=""
                    className="w-14 h-14 rounded-full object-cover shrink-0 border border-white/10"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-brand-navy/50 flex items-center justify-center text-xl font-bold text-brand-cyan shrink-0">
                    {m.name_en?.[0] || "?"}
                  </div>
                )}
                <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                  <span className="font-syne font-bold text-sm text-white truncate">{m.name_en}</span>
                  <span className="text-xs text-brand-cyan font-mono truncate">{m.role_en}</span>
                  <span className="text-[10px] text-white/30 font-mono">Order {m.order ?? "—"}</span>
                  {m.linkedin && (
                    <a
                      href={m.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] text-white/30 hover:text-white/60 flex items-center gap-1 transition-colors w-fit"
                    >
                      <Link2 className="w-3 h-3" /> LinkedIn
                    </a>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <IconButton label="Edit member" tone="cyan" onClick={() => startEdit(m)}>
                    <Edit3 className="w-3.5 h-3.5" />
                  </IconButton>
                  <IconButton label="Remove member" tone="red" onClick={() => handleDelete(m)}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </IconButton>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <EntityForm
          title={isNew ? "New member" : `Edit: ${form.name_en || "member"}`}
          onSubmit={handleSubmit}
          onCancel={close}
        >
          <ImageUploadField
            label="Member photo"
            value={form.photo}
            folder="team"
            onChange={set("photo")}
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
            <Field
              label="Role (EN)"
              required
              value={form.role_en}
              onChange={set("role_en")}
              error={errors.role_en}
              dir="ltr"
            />
            <Field label="Role (AR)" value={form.role_ar} onChange={set("role_ar")} dir="rtl" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field
              label="LinkedIn URL"
              value={form.linkedin}
              onChange={set("linkedin")}
              error={errors.linkedin}
              placeholder="https://linkedin.com/in/..."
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

          <div className="flex items-center gap-3">
            <SaveButton pending={pending} label={isNew ? "Add member" : "Save member"} />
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
