"use client";

import { useMemo, useState } from "react";
import {
  CheckCheck,
  CheckCircle,
  Download,
  Mail,
  MessageCircle,
  NotebookPen,
  Trash2,
  Undo2,
} from "lucide-react";
import {
  LEAD_STATUSES,
  deleteLead,
  markAllLeadsRead,
  setLeadNotes,
  setLeadRead,
  setLeadStatus,
  type LeadStatus,
} from "@/lib/data-service";
import {
  Badge,
  EmptyState,
  GhostButton,
  IconButton,
  Panel,
  PanelHeader,
  SearchInput,
  SelectField,
  type ConfirmState,
  type ToastType,
} from "../ui";

type Lead = {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
  service?: string;
  message?: string;
  status?: LeadStatus;
  notes?: string;
  read?: boolean;
  createdAt?: string;
};

const STATUS_TONE: Record<LeadStatus, "cyan" | "amber" | "purple" | "green" | "red"> = {
  new: "cyan",
  contacted: "amber",
  quoted: "purple",
  won: "green",
  lost: "red",
};

const STATUS_LABEL: Record<LeadStatus, string> = {
  new: "New",
  contacted: "Contacted",
  quoted: "Quoted",
  won: "Won",
  lost: "Lost",
};

function leadStatus(lead: Lead): LeadStatus {
  return lead.status && LEAD_STATUSES.includes(lead.status) ? lead.status : "new";
}

/** Short, locale-independent timestamp — admins compare these at a glance. */
function formatDate(iso?: string): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function relativeDays(iso?: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const days = Math.floor((Date.now() - date.getTime()) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  return `${Math.floor(days / 30)} mo ago`;
}

function csvCell(value: unknown): string {
  const text = value == null ? "" : String(value);
  // Prefix formula-leading characters so spreadsheets treat them as text.
  const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

function exportLeadsCsv(leads: Lead[]) {
  const headers = ["Date", "Name", "Email", "Phone", "Company", "Interest", "Status", "Read", "Message", "Notes"];
  const rows = leads.map((l) =>
    [
      formatDate(l.createdAt),
      l.name,
      l.email,
      l.phone,
      l.company,
      l.service,
      STATUS_LABEL[leadStatus(l)],
      l.read ? "read" : "unread",
      l.message,
      l.notes,
    ]
      .map(csvCell)
      .join(",")
  );

  // BOM so Excel opens Arabic content in the right encoding.
  const blob = new Blob(["﻿" + [headers.map(csvCell).join(","), ...rows].join("\r\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `devsmartx-leads-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export default function LeadsTab({
  leads,
  reload,
  showToast,
  askConfirm,
}: {
  leads: Lead[];
  reload: () => Promise<void> | void;
  showToast: (msg: string, type?: ToastType) => void;
  askConfirm: (state: ConfirmState) => void;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | LeadStatus>("all");
  const [readFilter, setReadFilter] = useState<"all" | "unread" | "read">("all");
  const [notesOpenFor, setNotesOpenFor] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((lead) => {
      if (statusFilter !== "all" && leadStatus(lead) !== statusFilter) return false;
      if (readFilter === "unread" && lead.read) return false;
      if (readFilter === "read" && !lead.read) return false;
      if (!q) return true;
      return [lead.name, lead.email, lead.phone, lead.company, lead.service, lead.message, lead.notes]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(q));
    });
  }, [leads, search, statusFilter, readFilter]);

  const unreadCount = leads.filter((l) => !l.read).length;

  const guard = async (action: () => Promise<unknown>, success: string) => {
    try {
      await action();
      await reload();
      showToast(success);
    } catch (error) {
      console.error(error);
      showToast(`Action failed: ${(error as Error).message || "unknown error"}`, "error");
    }
  };

  const handleStatus = (lead: Lead, status: LeadStatus) =>
    guard(() => setLeadStatus(lead.id, status), `Marked as ${STATUS_LABEL[status]}`);

  const handleToggleRead = (lead: Lead) =>
    guard(() => setLeadRead(lead.id, !lead.read), lead.read ? "Marked unread" : "Marked read");

  const handleDelete = (lead: Lead) =>
    askConfirm({
      msg: "Delete this lead?",
      detail: `${lead.name || "Unnamed"} — ${lead.email || "no email"}. This cannot be undone.`,
      onConfirm: () => guard(() => deleteLead(lead.id), "Lead deleted"),
    });

  const handleMarkAllRead = () =>
    askConfirm({
      msg: `Mark all ${unreadCount} unread leads as read?`,
      confirmLabel: "Mark all read",
      destructive: false,
      onConfirm: () =>
        guard(async () => {
          await markAllLeadsRead(leads);
        }, "All leads marked read"),
    });

  const saveNotes = (lead: Lead) =>
    guard(async () => {
      await setLeadNotes(lead.id, noteDraft);
      setNotesOpenFor(null);
    }, "Notes saved");

  const contactLinks = (lead: Lead) => (
    <>
      {lead.email && (
        <a
          href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(lead.email)}`}
          target="_blank"
          rel="noopener noreferrer"
          title={`Email ${lead.email}`}
          aria-label={`Email ${lead.email}`}
          className="p-1.5 rounded-full bg-brand-blue/10 border border-brand-blue/25 text-brand-blue hover:bg-brand-blue hover:text-brand-navy transition-all"
        >
          <Mail className="w-3.5 h-3.5" />
        </a>
      )}
      {lead.phone && (
        <a
          href={`https://wa.me/${lead.phone.replace(/\D/g, "")}`}
          target="_blank"
          rel="noopener noreferrer"
          title={`WhatsApp ${lead.phone}`}
          aria-label={`WhatsApp ${lead.phone}`}
          className="p-1.5 rounded-full bg-green-500/10 border border-green-500/25 text-green-500 hover:bg-green-500 hover:text-brand-navy transition-all"
        >
          <MessageCircle className="w-3.5 h-3.5" />
        </a>
      )}
    </>
  );

  const statusSelect = (lead: Lead) => (
    <select
      value={leadStatus(lead)}
      onChange={(e) => handleStatus(lead, e.target.value as LeadStatus)}
      aria-label={`Pipeline status for ${lead.name || "lead"}`}
      className="px-2 py-1 rounded bg-black/40 border border-white/10 text-white text-[11px] font-syne cursor-pointer focus:outline-none focus:border-brand-cyan/50"
    >
      {LEAD_STATUSES.map((s) => (
        <option key={s} value={s} className="bg-background-dark">
          {STATUS_LABEL[s]}
        </option>
      ))}
    </select>
  );

  const notesEditor = (lead: Lead) =>
    notesOpenFor === lead.id ? (
      <div className="flex flex-col gap-2 mt-2">
        <textarea
          rows={3}
          value={noteDraft}
          onChange={(e) => setNoteDraft(e.target.value)}
          placeholder="Internal notes — not visible to the client"
          className="px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white text-xs focus:outline-none focus:border-brand-cyan/50 w-full"
        />
        <div className="flex gap-2">
          <GhostButton tone="cyan" onClick={() => saveNotes(lead)}>
            Save notes
          </GhostButton>
          <GhostButton onClick={() => setNotesOpenFor(null)}>Cancel</GhostButton>
        </div>
      </div>
    ) : (
      lead.notes && (
        <p className="mt-2 text-[11px] text-amber-300/70 italic leading-relaxed whitespace-pre-wrap break-words">
          {lead.notes}
        </p>
      )
    );

  return (
    <Panel>
      <PanelHeader
        title="Leads Inbox"
        subtitle={`${leads.length} total · ${unreadCount} unread · showing ${filtered.length}`}
        actions={
          <>
            <SearchInput value={search} onChange={setSearch} placeholder="Search leads..." />
            {unreadCount > 0 && (
              <GhostButton tone="cyan" onClick={handleMarkAllRead} title="Mark every unread lead as read">
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Mark all read</span>
              </GhostButton>
            )}
            <GhostButton
              onClick={() => {
                exportLeadsCsv(filtered);
                showToast(`Exported ${filtered.length} leads to CSV`);
              }}
              title="Download the filtered leads as CSV"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </GhostButton>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <SelectField
          label="Pipeline stage"
          value={statusFilter}
          onChange={(v) => setStatusFilter(v as "all" | LeadStatus)}
          options={[
            { value: "all", label: "All stages" },
            ...LEAD_STATUSES.map((s) => ({ value: s, label: STATUS_LABEL[s] })),
          ]}
        />
        <SelectField
          label="Read state"
          value={readFilter}
          onChange={(v) => setReadFilter(v as "all" | "unread" | "read")}
          options={[
            { value: "all", label: "All leads" },
            { value: "unread", label: "Unread only" },
            { value: "read", label: "Read only" },
          ]}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          label={leads.length === 0 ? "No leads yet" : "No leads match these filters"}
          hint={
            leads.length === 0
              ? "Submissions from the contact form land here instantly."
              : "Try clearing the search or switching the stage filter."
          }
        />
      ) : (
        <>
          {/* Mobile card list */}
          <div className="flex flex-col gap-3 lg:hidden">
            {filtered.map((lead) => (
              <div
                key={lead.id}
                className={`rounded-2xl border border-white/10 p-4 flex flex-col gap-2 ${
                  !lead.read ? "bg-brand-cyan/[0.04]" : "bg-white/[0.01]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-semibold text-white text-sm break-words">
                      {lead.name || "Unnamed"}
                    </span>
                    <span className="text-[10px] text-white/40 break-all">{lead.email}</span>
                    <span className="text-[10px] text-white/30 font-mono">
                      {formatDate(lead.createdAt)} · {relativeDays(lead.createdAt)}
                    </span>
                  </div>
                  <Badge tone={STATUS_TONE[leadStatus(lead)]}>{STATUS_LABEL[leadStatus(lead)]}</Badge>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-white/40">Company</span>
                    <div className="text-white/70 break-words">{lead.company || "—"}</div>
                  </div>
                  <div>
                    <span className="text-white/40">Interest</span>
                    <div className="text-brand-cyan font-mono break-words">{lead.service || "—"}</div>
                  </div>
                </div>

                {lead.message && (
                  <div className="text-xs">
                    <span className="text-white/40">Message</span>
                    <div className="text-white/55 mt-0.5 whitespace-pre-wrap break-words leading-relaxed">
                      {lead.message}
                    </div>
                  </div>
                )}

                {notesEditor(lead)}

                <div className="flex items-center gap-2 pt-1 flex-wrap">
                  {contactLinks(lead)}
                  {statusSelect(lead)}
                  <IconButton
                    label={lead.read ? "Mark unread" : "Mark read"}
                    tone={lead.read ? "neutral" : "cyan"}
                    onClick={() => handleToggleRead(lead)}
                  >
                    {lead.read ? <Undo2 className="w-3.5 h-3.5" /> : <CheckCircle className="w-3.5 h-3.5" />}
                  </IconButton>
                  <IconButton
                    label="Internal notes"
                    onClick={() => {
                      setNotesOpenFor(lead.id);
                      setNoteDraft(lead.notes || "");
                    }}
                  >
                    <NotebookPen className="w-3.5 h-3.5" />
                  </IconButton>
                  <IconButton label="Delete lead" tone="red" onClick={() => handleDelete(lead)}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </IconButton>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop table */}
          <div className="w-full overflow-x-auto hidden lg:block">
            <table className="w-full text-start border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/10 text-white/40 uppercase font-syne font-bold">
                  <th scope="col" className="py-3 px-3 text-start w-[13%]">Received</th>
                  <th scope="col" className="py-3 px-3 text-start w-[19%]">Sender</th>
                  <th scope="col" className="py-3 px-3 text-start w-[11%]">Company</th>
                  <th scope="col" className="py-3 px-3 text-start w-[10%]">Interest</th>
                  <th scope="col" className="py-3 px-3 text-start w-[29%]">Message</th>
                  <th scope="col" className="py-3 px-3 text-center w-[18%]">Pipeline</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((lead) => (
                  <tr
                    key={lead.id}
                    className={`border-b border-white/5 hover:bg-white/[0.02] transition-colors ${
                      !lead.read ? "bg-brand-cyan/[0.03]" : ""
                    }`}
                  >
                    <td className="py-4 px-3 align-top">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-white/70 font-mono text-[11px]">
                          {formatDate(lead.createdAt)}
                        </span>
                        <span className="text-white/35 text-[10px]">{relativeDays(lead.createdAt)}</span>
                      </div>
                    </td>
                    <td className="py-4 px-3 font-semibold align-top">
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <span className="break-words">{lead.name || "Unnamed"}</span>
                        <span className="text-[11px] text-white/50 break-all">{lead.email}</span>
                        {lead.phone && (
                          <span className="text-[11px] text-white/35 font-mono" dir="ltr">
                            {lead.phone}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-3 text-white/70 align-top break-words">{lead.company || "—"}</td>
                    <td className="py-4 px-3 text-brand-cyan font-mono align-top break-words">
                      {lead.service || "—"}
                    </td>
                    <td className="py-4 px-3 text-white/60 align-top">
                      <div className="whitespace-pre-wrap break-words leading-relaxed">{lead.message}</div>
                      {notesEditor(lead)}
                    </td>
                    <td className="py-4 px-3 align-top">
                      <div className="flex flex-col items-center gap-2">
                        {statusSelect(lead)}
                        <div className="flex items-center justify-center gap-1.5 flex-wrap">
                          {contactLinks(lead)}
                          <IconButton
                            label={lead.read ? "Mark unread" : "Mark read"}
                            tone={lead.read ? "neutral" : "cyan"}
                            onClick={() => handleToggleRead(lead)}
                          >
                            {lead.read ? (
                              <Undo2 className="w-3.5 h-3.5" />
                            ) : (
                              <CheckCircle className="w-3.5 h-3.5" />
                            )}
                          </IconButton>
                          <IconButton
                            label="Internal notes"
                            onClick={() => {
                              setNotesOpenFor(lead.id);
                              setNoteDraft(lead.notes || "");
                            }}
                          >
                            <NotebookPen className="w-3.5 h-3.5" />
                          </IconButton>
                          <IconButton label="Delete lead" tone="red" onClick={() => handleDelete(lead)}>
                            <Trash2 className="w-3.5 h-3.5" />
                          </IconButton>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Panel>
  );
}
