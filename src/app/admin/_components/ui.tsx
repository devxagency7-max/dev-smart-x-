"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  AlertTriangle,
  FileText,
  Image as ImageIcon,
  Loader2,
  Save,
  Search,
  Upload,
  X,
} from "lucide-react";
import {
  DOC_TYPES,
  IMAGE_TYPES,
  deleteCmsFile,
  uploadCmsFile,
  validateFile,
} from "./upload";

// ── Toasts ──────────────────────────────────────────────────────────────────

export type ToastType = "success" | "error" | "info";
export type Toast = { id: string; msg: string; type: ToastType };

export function useToasts() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
  }, []);

  const showToast = useCallback(
    (msg: string, type: ToastType = "success") => {
      // randomUUID avoids the id collisions a Date.now() key produces when two
      // toasts land in the same millisecond.
      const id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random()}`;
      setToasts((prev) => [...prev, { id, msg, type }]);
      // Errors stay longer — they usually carry something to act on.
      const ttl = type === "error" ? 7000 : 3500;
      timers.current.set(id, setTimeout(() => dismiss(id), ttl));
    },
    [dismiss]
  );

  // Clear pending timers if the dashboard unmounts mid-toast.
  useEffect(() => {
    const map = timers.current;
    return () => {
      map.forEach((t) => clearTimeout(t));
      map.clear();
    };
  }, []);

  return { toasts, showToast, dismiss };
}

export function Toasts({ toasts, dismiss }: { toasts: Toast[]; dismiss: (id: string) => void }) {
  return (
    <div
      className="fixed top-20 right-4 z-[200] flex flex-col gap-2 max-w-[min(92vw,22rem)]"
      aria-live="polite"
      role="status"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-start gap-2.5 px-4 py-3 rounded-xl text-sm font-syne font-semibold shadow-2xl transition-all ${
            t.type === "success"
              ? "bg-green-500/15 border border-green-500/30 text-green-400"
              : t.type === "error"
                ? "bg-red-500/15 border border-red-500/30 text-red-400"
                : "bg-brand-cyan/15 border border-brand-cyan/30 text-brand-cyan"
          }`}
        >
          <span aria-hidden="true">
            {t.type === "success" ? "✓" : t.type === "error" ? "✗" : "ℹ"}
          </span>
          <span className="flex-1 leading-relaxed">{t.msg}</span>
          <button
            type="button"
            onClick={() => dismiss(t.id)}
            aria-label="Dismiss notification"
            className="shrink-0 opacity-60 hover:opacity-100 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}

// ── Confirm dialog ──────────────────────────────────────────────────────────

export type ConfirmState = {
  msg: string;
  detail?: string;
  confirmLabel?: string;
  destructive?: boolean;
  onConfirm: () => void | Promise<void>;
};

/** Modal confirm with Esc-to-cancel and focus moved onto the safe action. */
export function ConfirmDialog({
  state,
  onClose,
}: {
  state: ConfirmState | null;
  onClose: () => void;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!state) return;
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [state, onClose]);

  if (!state) return null;

  const run = async () => {
    setBusy(true);
    try {
      await state.onConfirm();
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[300] flex items-center justify-center p-4"
      style={{ background: "rgba(2,5,10,0.75)", backdropFilter: "blur(8px)" }}
      role="dialog"
      aria-modal="true"
      aria-label={state.msg}
    >
      <div className="bg-[#0b1f3a] border border-white/10 rounded-2xl p-6 w-full max-w-sm shadow-2xl flex flex-col gap-4">
        <p className="text-white font-syne font-semibold text-base">{state.msg}</p>
        {state.detail && <p className="text-white/50 text-xs leading-relaxed">{state.detail}</p>}
        <div className="flex gap-3 justify-end">
          <button
            ref={cancelRef}
            onClick={onClose}
            disabled={busy}
            className="px-4 py-2 rounded-xl border border-white/10 text-white/60 hover:text-white hover:bg-white/5 text-sm font-syne font-semibold transition-all cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={run}
            disabled={busy}
            className={`px-4 py-2 rounded-xl text-sm font-syne font-semibold transition-all cursor-pointer disabled:opacity-50 flex items-center gap-2 ${
              state.destructive === false
                ? "bg-brand-cyan/15 border border-brand-cyan/30 text-brand-cyan hover:bg-brand-cyan/25"
                : "bg-red-500/15 border border-red-500/30 text-red-400 hover:bg-red-500/25"
            }`}
          >
            {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{state.confirmLabel || "Delete"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Layout ──────────────────────────────────────────────────────────────────

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`glass-panel p-4 sm:p-6 lg:p-8 rounded-3xl flex flex-col gap-6 w-full min-w-0 ${className}`}
    >
      {children}
    </div>
  );
}

export function PanelHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex flex-col gap-1">
        <h3 className="font-syne font-bold text-lg text-white uppercase">{title}</h3>
        {subtitle && <p className="text-white/40 text-xs font-dm-sans">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
    </div>
  );
}

export function EmptyState({ label, hint }: { label: string; hint?: string }) {
  return (
    <div className="py-10 text-center flex flex-col items-center gap-2">
      <span className="text-white/30 font-mono text-xs uppercase tracking-widest">{label}</span>
      {hint && <span className="text-white/25 text-xs font-dm-sans">{hint}</span>}
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "cyan" | "green" | "amber" | "red" | "purple";
}) {
  const tones = {
    neutral: "bg-white/5 border-white/15 text-white/60",
    cyan: "bg-brand-cyan/10 border-brand-cyan/25 text-brand-cyan",
    green: "bg-emerald-500/10 border-emerald-500/25 text-emerald-400",
    amber: "bg-amber-500/10 border-amber-500/25 text-amber-400",
    red: "bg-red-500/10 border-red-500/25 text-red-400",
    purple: "bg-purple-500/10 border-purple-500/25 text-purple-400",
  };
  return (
    <span
      className={`px-2.5 py-1 rounded border text-[10px] font-syne font-bold uppercase tracking-wider whitespace-nowrap ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

// ── Form fields ─────────────────────────────────────────────────────────────

const inputClass =
  "px-3 py-2.5 rounded-xl bg-black/30 border text-white font-dm-sans text-sm focus:outline-none focus:ring-1 transition-all w-full";

function controlClass(error?: string) {
  return `${inputClass} ${
    error
      ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/40"
      : "border-white/10 focus:border-brand-cyan/50 focus:ring-brand-cyan/30"
  }`;
}

function FieldShell({
  id,
  label,
  error,
  hint,
  required,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5 min-w-0">
      <label
        htmlFor={id}
        className="font-syne text-[10px] text-white/50 uppercase tracking-wider font-semibold flex items-center gap-1"
      >
        <span>{label}</span>
        {required && (
          <span className="text-brand-cyan" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {error ? (
        <span
          id={`${id}-error`}
          className="text-red-400 text-[11px] font-dm-sans flex items-center gap-1"
        >
          <AlertTriangle className="w-3 h-3 shrink-0" />
          {error}
        </span>
      ) : (
        hint && <span className="text-white/30 text-[11px] font-dm-sans">{hint}</span>
      )}
    </div>
  );
}

export function Field({
  label,
  value,
  onChange,
  type = "text",
  error,
  hint,
  required,
  placeholder,
  dir,
  min,
  max,
}: {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  type?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  placeholder?: string;
  dir?: "ltr" | "rtl";
  min?: number;
  max?: number;
}) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} required={required}>
      <input
        id={id}
        type={type}
        value={value ?? ""}
        placeholder={placeholder}
        dir={dir}
        min={min}
        max={max}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(e) => onChange(e.target.value)}
        className={controlClass(error)}
      />
    </FieldShell>
  );
}

export function TextAreaField({
  label,
  value,
  onChange,
  rows = 3,
  error,
  hint,
  required,
  placeholder,
  dir,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  error?: string;
  hint?: string;
  required?: boolean;
  placeholder?: string;
  dir?: "ltr" | "rtl";
}) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} required={required}>
      <textarea
        id={id}
        rows={rows}
        value={value ?? ""}
        placeholder={placeholder}
        dir={dir}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(e) => onChange(e.target.value)}
        className={`${controlClass(error)} resize-y leading-relaxed`}
      />
    </FieldShell>
  );
}

export function SelectField({
  label,
  value,
  onChange,
  options,
  error,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  error?: string;
  hint?: string;
}) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} error={error} hint={hint}>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${controlClass(error)} cursor-pointer`}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-background-dark">
            {o.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

export function ToggleField({
  label,
  checked,
  onChange,
  hint,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  hint?: string;
}) {
  const id = useId();
  return (
    <div className="flex items-start gap-2.5">
      <input
        id={id}
        type="checkbox"
        checked={!!checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 rounded bg-black border-white/20 text-brand-cyan focus:ring-1 focus:ring-brand-cyan/40 w-4 h-4 cursor-pointer shrink-0"
      />
      <label htmlFor={id} className="flex flex-col gap-0.5 cursor-pointer">
        <span className="text-xs font-medium text-white/80 font-dm-sans">{label}</span>
        {hint && <span className="text-white/35 text-[11px]">{hint}</span>}
      </label>
    </div>
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder = "Search...",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  const id = useId();
  return (
    <div className="relative min-w-0 w-full sm:w-64">
      <label htmlFor={id} className="sr-only">
        {placeholder}
      </label>
      <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/30 pointer-events-none" />
      <input
        id={id}
        type="search"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full ps-9 pe-3 py-2 rounded-xl bg-black/30 border border-white/10 text-white text-xs font-dm-sans focus:outline-none focus:border-brand-cyan/50 transition-all"
      />
    </div>
  );
}

// ── Buttons ─────────────────────────────────────────────────────────────────

export function SaveButton({
  pending,
  label = "Save",
  pendingLabel = "Saving...",
  type = "submit",
  onClick,
  disabled,
}: {
  pending?: boolean;
  label?: string;
  pendingLabel?: string;
  type?: "submit" | "button";
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={pending || disabled}
      className="px-5 py-3 rounded-xl bg-brand-cyan text-brand-navy font-bold text-xs font-syne hover:bg-white transition-all flex items-center gap-2 cursor-pointer w-fit disabled:opacity-60 disabled:cursor-wait"
    >
      {pending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
      <span>{pending ? pendingLabel : label}</span>
    </button>
  );
}

export function GhostButton({
  children,
  onClick,
  tone = "neutral",
  title,
}: {
  children: ReactNode;
  onClick: () => void;
  tone?: "neutral" | "cyan" | "red";
  title?: string;
}) {
  const tones = {
    neutral: "border-white/10 text-white/60 hover:text-white hover:bg-white/5",
    cyan: "border-brand-cyan/25 text-brand-cyan hover:bg-brand-cyan/10",
    red: "border-red-500/25 text-red-400 hover:bg-red-500/10",
  };
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-syne font-semibold transition-all cursor-pointer whitespace-nowrap ${tones[tone]}`}
    >
      {children}
    </button>
  );
}

export function IconButton({
  children,
  onClick,
  label,
  tone = "neutral",
}: {
  children: ReactNode;
  onClick: () => void;
  label: string;
  tone?: "neutral" | "cyan" | "green" | "red";
}) {
  const tones = {
    neutral: "hover:bg-white/10",
    cyan: "hover:bg-brand-cyan hover:text-brand-navy",
    green: "hover:bg-emerald-500 hover:text-white",
    red: "hover:bg-red-500 hover:text-white",
  };
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`p-1.5 rounded bg-white/5 text-white/70 transition-all cursor-pointer ${tones[tone]}`}
    >
      {children}
    </button>
  );
}

// ── Media fields ────────────────────────────────────────────────────────────

function useUploader(folder: string, accept: string[], onUploadError?: (msg: string) => void) {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const upload = async (file: File): Promise<string | null> => {
    const invalid = validateFile(file, accept);
    if (invalid) {
      onUploadError?.(invalid);
      return null;
    }
    setIsUploading(true);
    setProgress(0);
    try {
      return await uploadCmsFile(file, folder, setProgress);
    } catch (error) {
      console.error("Upload error:", error);
      onUploadError?.(`Upload failed: ${(error as Error).message || "Unknown error"}`);
      return null;
    } finally {
      setIsUploading(false);
      setProgress(0);
    }
  };

  return { upload, isUploading, progress };
}

function ProgressBar({ percent }: { percent: number }) {
  return (
    <div
      className="h-1 w-full rounded-full bg-white/10 overflow-hidden"
      role="progressbar"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full bg-brand-cyan transition-all duration-150"
        style={{ width: `${Math.max(percent, 4)}%` }}
      />
    </div>
  );
}

export function ImageUploadField({
  label,
  value,
  onChange,
  folder,
  onUploadError,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder: string;
  onUploadError?: (msg: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { upload, isUploading, progress } = useUploader(folder, IMAGE_TYPES, onUploadError);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-picking the same file
    if (!file) return;
    const url = await upload(file);
    if (url) onChange(url);
  };

  return (
    <div className="flex flex-col gap-1.5">
      <span className="font-syne text-[10px] text-white/50 uppercase tracking-wider font-semibold">
        {label}
      </span>
      <div className="flex items-center gap-3 flex-wrap">
        {value ? (
          <div className="relative w-14 h-14 rounded-lg overflow-hidden border border-white/10 shrink-0">
            <img src={value} alt={`${label} preview`} className="w-full h-full object-cover" />
            <button
              type="button"
              aria-label={`Remove ${label}`}
              onClick={() => {
                // Free the Cloudinary asset so clearing a field does not leave
                // an orphan behind in the account.
                void deleteCmsFile(value);
                onChange("");
              }}
              className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-red-500 flex items-center justify-center text-white cursor-pointer"
            >
              <X className="w-2.5 h-2.5" />
            </button>
          </div>
        ) : (
          <div
            onClick={() => inputRef.current?.click()}
            className="w-14 h-14 rounded-lg border border-dashed border-white/20 bg-white/[0.02] flex items-center justify-center cursor-pointer hover:border-brand-cyan/40 transition-colors shrink-0"
          >
            <ImageIcon className="w-5 h-5 text-white/30" />
          </div>
        )}
        <div className="flex flex-col gap-1.5 min-w-[11rem]">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={isUploading}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white/60 hover:text-white hover:border-brand-cyan/30 text-xs font-syne transition-all cursor-pointer disabled:cursor-wait"
          >
            {isUploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            <span>
              {isUploading ? `Uploading ${progress}%` : value ? "Replace image" : "Upload image"}
            </span>
          </button>
          {isUploading && <ProgressBar percent={progress} />}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={IMAGE_TYPES.join(",")}
          className="hidden"
          onChange={handleFile}
        />
      </div>
    </div>
  );
}

export function FileUploadField({
  label,
  value,
  onChange,
  folder,
  onUploadError,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder: string;
  onUploadError?: (msg: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { upload, isUploading, progress } = useUploader(folder, DOC_TYPES, onUploadError);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const url = await upload(file);
    if (url) onChange(url);
  };

  return (
    <div className="flex flex-col gap-1.5">
      <span className="font-syne text-[10px] text-white/50 uppercase tracking-wider font-semibold">
        {label}
      </span>
      <div className="flex items-center gap-3 flex-wrap">
        {value ? (
          <a
            href={value}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 border border-brand-cyan/20 text-brand-cyan hover:text-white hover:border-brand-cyan/40 text-xs font-syne transition-all"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>View current file</span>
          </a>
        ) : (
          <span className="text-xs text-white/30 font-dm-sans">No file uploaded</span>
        )}
        <div className="flex flex-col gap-1.5 min-w-[11rem]">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={isUploading}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white/60 hover:text-white hover:border-brand-cyan/30 text-xs font-syne transition-all cursor-pointer disabled:cursor-wait"
          >
            {isUploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            <span>
              {isUploading ? `Uploading ${progress}%` : value ? "Replace PDF" : "Upload PDF"}
            </span>
          </button>
          {isUploading && <ProgressBar percent={progress} />}
        </div>
        {value && (
          <IconButton
            label="Remove file"
            tone="red"
            onClick={() => {
              void deleteCmsFile(value);
              onChange("");
            }}
          >
            <X className="w-3.5 h-3.5" />
          </IconButton>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={handleFile}
        />
      </div>
    </div>
  );
}

// ── Unsaved-changes guard ───────────────────────────────────────────────────

/**
 * Warns before a browser-level navigation while a form holds unsaved edits.
 * In-app tab switches are guarded separately by the dashboard shell, which can
 * show a proper dialog instead of the browser's generic prompt.
 */
export function useUnsavedGuard(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);
}

export function DirtyNotice({ dirty }: { dirty: boolean }) {
  if (!dirty) return null;
  return (
    <span className="text-amber-400 text-[11px] font-syne font-semibold flex items-center gap-1">
      <AlertTriangle className="w-3 h-3" />
      Unsaved changes
    </span>
  );
}

/** Comma-separated string <-> array, used by the tag-ish fields across tabs. */
export const splitList = (value: string): string[] =>
  value
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);

export const joinList = (value: unknown): string =>
  Array.isArray(value) ? value.join(", ") : "";
