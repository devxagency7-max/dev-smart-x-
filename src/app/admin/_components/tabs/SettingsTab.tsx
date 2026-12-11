"use client";

import { useEffect, useMemo, useState } from "react";
import { updateSettings } from "@/lib/data-service";
import { fieldErrors, settingsSchema } from "@/lib/validation";
import { logAdminAction } from "@/lib/audit-log";
import {
  DirtyNotice,
  Field,
  FileUploadField,
  ImageUploadField,
  Panel,
  PanelHeader,
  SaveButton,
  TextAreaField,
  useUnsavedGuard,
  type ToastType,
} from "../ui";

/** Reads a dotted path out of a nested settings object. */
function get(obj: any, path: string): any {
  return path.split(".").reduce((acc, key) => (acc == null ? acc : acc[key]), obj);
}

/** Returns a copy of `obj` with `path` set to `value`, creating objects as needed. */
function setPath(obj: any, path: string, value: any): any {
  const [head, ...rest] = path.split(".");
  if (rest.length === 0) return { ...obj, [head]: value };
  return { ...obj, [head]: setPath(obj?.[head] ?? {}, rest.join("."), value) };
}

function SectionTitle({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex flex-col gap-1 pt-2 border-t border-white/5 first:border-0 first:pt-0">
      <h4 className="font-syne font-bold text-sm text-brand-cyan uppercase tracking-wide">{title}</h4>
      {hint && <p className="text-white/35 text-[11px] font-dm-sans leading-relaxed">{hint}</p>}
    </div>
  );
}

export default function SettingsTab({
  settings,
  onSaved,
  showToast,
}: {
  settings: any;
  onSaved: (next: any) => void;
  showToast: (msg: string, type?: ToastType) => void;
}) {
  const [draft, setDraft] = useState<any>(settings);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);

  // Pick up external changes (another admin saving, or the initial load).
  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const dirty = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(settings),
    [draft, settings]
  );
  useUnsavedGuard(dirty);

  const update = (path: string) => (value: any) => setDraft((d: any) => setPath(d, path, value));
  const text = (path: string) => get(draft, path) ?? "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const parsed = settingsSchema.safeParse(draft);
    if (!parsed.success) {
      const issues = fieldErrors(parsed.error);
      setErrors(issues);
      showToast(`Please fix ${Object.keys(issues).length} field(s) before saving`, "error");
      return;
    }

    setPending(true);
    try {
      // Merge over the loaded document so fields this form does not render
      // (and future additions) are never dropped.
      const saved = await updateSettings({ ...draft, ...parsed.data });
      onSaved(saved);
      logAdminAction("update", "settings", "global", "Global identity settings");
      showToast("Settings saved ✓");
    } catch (error) {
      console.error(error);
      showToast(`Could not save settings: ${(error as Error).message || "unknown error"}`, "error");
    } finally {
      setPending(false);
    }
  };

  return (
    <Panel>
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <PanelHeader
          title="Global Identity & Content"
          subtitle="Everything here is read live by the public site — no redeploy needed."
          actions={<DirtyNotice dirty={dirty} />}
        />

        <SectionTitle title="Company" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Field
            label="Company name"
            required
            value={text("companyName")}
            onChange={update("companyName")}
            error={errors.companyName}
          />
          <Field
            label="Tagline"
            value={text("tagline")}
            onChange={update("tagline")}
            error={errors.tagline}
          />
        </div>

        <SectionTitle title="Contact" hint="Used by the contact page, footer, and the floating WhatsApp dock." />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Field
            label="Contact email"
            type="email"
            required
            value={text("email")}
            onChange={update("email")}
            error={errors.email}
            dir="ltr"
          />
          <Field
            label="Contact phone"
            value={text("phone")}
            onChange={update("phone")}
            error={errors.phone}
            dir="ltr"
          />
          <Field
            label="WhatsApp number"
            value={text("whatsapp")}
            onChange={update("whatsapp")}
            error={errors.whatsapp}
            hint="Digits only, with country code — e.g. 201107130093"
            dir="ltr"
          />
          <Field
            label="Address"
            value={text("address")}
            onChange={update("address")}
            error={errors.address}
          />
        </div>

        <SectionTitle
          title="Homepage hero"
          hint="Line breaks are preserved exactly as typed, so you control where each line wraps."
        />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <TextAreaField
            label="Hero title (EN)"
            rows={3}
            value={text("heroTitle.en")}
            onChange={update("heroTitle.en")}
            error={errors["heroTitle.en"]}
            dir="ltr"
          />
          <TextAreaField
            label="Hero title (AR)"
            rows={3}
            value={text("heroTitle.ar")}
            onChange={update("heroTitle.ar")}
            error={errors["heroTitle.ar"]}
            dir="rtl"
          />
          <TextAreaField
            label="Hero subtitle (EN)"
            rows={4}
            value={text("heroSubtitle.en")}
            onChange={update("heroSubtitle.en")}
            error={errors["heroSubtitle.en"]}
            dir="ltr"
          />
          <TextAreaField
            label="Hero subtitle (AR)"
            rows={4}
            value={text("heroSubtitle.ar")}
            onChange={update("heroSubtitle.ar")}
            error={errors["heroSubtitle.ar"]}
            dir="rtl"
          />
        </div>

        <SectionTitle title="Headline statistics" hint="Shown in the hero and the about section." />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          <Field
            label="Projects"
            value={text("statistics.projects")}
            onChange={update("statistics.projects")}
            error={errors["statistics.projects"]}
            placeholder="25+"
          />
          <Field
            label="Satisfaction"
            value={text("statistics.satisfaction")}
            onChange={update("statistics.satisfaction")}
            error={errors["statistics.satisfaction"]}
            placeholder="98%"
          />
          <Field
            label="Hours delivered"
            value={text("statistics.hours")}
            onChange={update("statistics.hours")}
            error={errors["statistics.hours"]}
            placeholder="1000+"
          />
          <Field
            label="Support"
            value={text("statistics.support")}
            onChange={update("statistics.support")}
            error={errors["statistics.support"]}
            placeholder="24/7"
          />
        </div>

        <SectionTitle title="Social profiles" hint="Leave a field empty to hide that icon from the site." />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {(
            [
              ["socials.facebook", "Facebook"],
              ["socials.instagram", "Instagram"],
              ["socials.tiktok", "TikTok"],
              ["socials.telegram", "Telegram"],
              ["socials.linkedin", "LinkedIn"],
              ["socialLinks.twitter", "X / Twitter"],
              ["socialLinks.github", "GitHub"],
            ] as const
          ).map(([path, label]) => (
            <Field
              key={path}
              label={label}
              value={text(path)}
              onChange={update(path)}
              error={errors[path]}
              placeholder="https://..."
              dir="ltr"
            />
          ))}
        </div>

        <SectionTitle title="SEO defaults" hint="Drives the page title, meta description, and social preview." />
        <div className="flex flex-col gap-5">
          <Field
            label="Default title"
            required
            value={text("seo.defaultTitle")}
            onChange={update("seo.defaultTitle")}
            error={errors["seo.defaultTitle"]}
            hint={`${String(text("seo.defaultTitle")).length} characters — search engines show roughly 60.`}
          />
          <TextAreaField
            label="Default description"
            required
            rows={3}
            value={text("seo.defaultDescription")}
            onChange={update("seo.defaultDescription")}
            error={errors["seo.defaultDescription"]}
            hint={`${String(text("seo.defaultDescription")).length} characters — aim for 150 to 160.`}
          />
          <TextAreaField
            label="Keywords (comma-separated)"
            rows={3}
            value={text("seo.keywords")}
            onChange={update("seo.keywords")}
            error={errors["seo.keywords"]}
          />
          <ImageUploadField
            label="Social share image (OG image)"
            value={text("seo.ogImage")}
            folder="settings"
            onChange={update("seo.ogImage")}
            onUploadError={(msg) => showToast(msg, "error")}
          />
        </div>

        <SectionTitle title="Documents" />
        <FileUploadField
          label="Company profile PDF"
          value={text("companyProfilePdfUrl")}
          folder="documents"
          onChange={update("companyProfilePdfUrl")}
          onUploadError={(msg) => showToast(msg, "error")}
        />

        <div className="flex items-center gap-4 pt-2">
          <SaveButton pending={pending} label="Save settings" disabled={!dirty} />
          {!dirty && <span className="text-white/30 text-[11px] font-dm-sans">No changes to save</span>}
        </div>
      </form>
    </Panel>
  );
}
