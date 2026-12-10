"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { updateSiteConfig } from "@/lib/data-service";
import { fieldErrors, siteConfigSchema } from "@/lib/validation";
import { logAdminAction } from "@/lib/audit-log";
import {
  DirtyNotice,
  Field,
  Panel,
  PanelHeader,
  SaveButton,
  TextAreaField,
  ToggleField,
  useUnsavedGuard,
  type ToastType,
} from "../ui";

export default function ConfigTab({
  config,
  onSaved,
  showToast,
}: {
  config: any;
  onSaved: (next: any) => void;
  showToast: (msg: string, type?: ToastType) => void;
}) {
  const [draft, setDraft] = useState<any>(config);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);

  useEffect(() => {
    setDraft(config);
  }, [config]);

  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(config), [draft, config]);
  useUnsavedGuard(dirty);

  const set = (key: string) => (value: any) => setDraft((d: any) => ({ ...d, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const parsed = siteConfigSchema.safeParse({
      primaryColor: draft.primaryColor || "#0a1628",
      accentColor: draft.accentColor || "#00d4ff",
      enableAICore: !!draft.enableAICore,
      enableTestimonials: !!draft.enableTestimonials,
      enableClients: !!draft.enableClients,
      maintenanceMode: !!draft.maintenanceMode,
      maintenanceMessage: draft.maintenanceMessage || "",
    });

    if (!parsed.success) {
      const issues = fieldErrors(parsed.error);
      setErrors(issues);
      showToast("Please fix the highlighted fields", "error");
      return;
    }

    setPending(true);
    try {
      const saved = await updateSiteConfig({ ...draft, ...parsed.data });
      onSaved(saved);
      logAdminAction("update", "site_config", "global", "Site configuration");
      showToast("Site config saved ✓");
    } catch (error) {
      console.error(error);
      showToast(`Could not save config: ${(error as Error).message || "unknown error"}`, "error");
    } finally {
      setPending(false);
    }
  };

  return (
    <Panel>
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <PanelHeader
          title="Appearance & Toggles"
          subtitle="Section switches and theme accents applied across the public site."
          actions={<DirtyNotice dirty={dirty} />}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="flex items-end gap-3">
            <Field
              label="Primary colour"
              value={draft?.primaryColor ?? ""}
              onChange={set("primaryColor")}
              error={errors.primaryColor}
              hint="Deep background tone — exposed as --brand-primary."
              placeholder="#0a1628"
              dir="ltr"
            />
            <span
              className="w-10 h-10 rounded-xl border border-white/15 shrink-0 mb-1"
              style={{ background: draft?.primaryColor || "#0a1628" }}
              aria-hidden="true"
            />
          </div>
          <div className="flex items-end gap-3">
            <Field
              label="Accent colour"
              value={draft?.accentColor ?? ""}
              onChange={set("accentColor")}
              error={errors.accentColor}
              hint="Highlight tone — exposed as --brand-accent."
              placeholder="#00d4ff"
              dir="ltr"
            />
            <span
              className="w-10 h-10 rounded-xl border border-white/15 shrink-0 mb-1"
              style={{ background: draft?.accentColor || "#00d4ff" }}
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="flex flex-col gap-4 pt-2 border-t border-white/5">
          <h4 className="font-syne font-bold text-sm text-brand-cyan uppercase tracking-wide">
            Section visibility
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ToggleField
              label="Hero terminal animation"
              checked={draft?.enableAICore ?? true}
              onChange={set("enableAICore")}
              hint="The animated brand frame behind the homepage hero."
            />
            <ToggleField
              label="Testimonials section"
              checked={draft?.enableTestimonials ?? true}
              onChange={set("enableTestimonials")}
              hint="Hides the reviews block on the homepage when off."
            />
            <ToggleField
              label="Client showcase section"
              checked={draft?.enableClients ?? true}
              onChange={set("enableClients")}
              hint="Hides the client logo strip on the homepage when off."
            />
          </div>
        </div>

        <div className="flex flex-col gap-4 pt-2 border-t border-white/5">
          <h4 className="font-syne font-bold text-sm text-amber-400 uppercase tracking-wide flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            Maintenance mode
          </h4>
          <ToggleField
            label="Put the public site into maintenance mode"
            checked={draft?.maintenanceMode ?? false}
            onChange={set("maintenanceMode")}
            hint="Visitors see a holding page instead of the site. The admin console stays reachable."
          />
          {draft?.maintenanceMode && (
            <TextAreaField
              label="Message shown to visitors"
              rows={2}
              value={draft?.maintenanceMessage ?? ""}
              onChange={set("maintenanceMessage")}
              error={errors.maintenanceMessage}
              placeholder="We are upgrading our systems and will be back shortly."
            />
          )}
          {draft?.maintenanceMode && !config?.maintenanceMode && (
            <p className="text-amber-400 text-xs font-dm-sans flex items-start gap-2 p-3 rounded-xl bg-amber-500/5 border border-amber-500/20">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Saving now takes the public website offline for every visitor. The admin console at
                /admin keeps working.
              </span>
            </p>
          )}
        </div>

        <div className="flex items-center gap-4 pt-2">
          <SaveButton pending={pending} label="Save config" disabled={!dirty} />
          {!dirty && <span className="text-white/30 text-[11px] font-dm-sans">No changes to save</span>}
        </div>
      </form>
    </Panel>
  );
}
