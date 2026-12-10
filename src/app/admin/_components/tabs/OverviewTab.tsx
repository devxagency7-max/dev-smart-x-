"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Clock, History, TriangleAlert } from "lucide-react";
import { LEAD_STATUSES, type LeadStatus } from "@/lib/data-service";
import { getRecentAuditEntries, type AuditEntry } from "@/lib/audit-log";
import type { CmsBlogPost } from "@/lib/blog-service";
import type { Product } from "@/lib/products-service";
import { Badge, Panel, PanelHeader, EmptyState } from "../ui";
import type { AdminTab } from "../types";

const DAY_MS = 86_400_000;

function startOfDay(date: Date): number {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy.getTime();
}

/** Real lead volume for the last 7 days, oldest first. */
function leadsPerDay(leads: any[]): { label: string; count: number }[] {
  const today = startOfDay(new Date());
  const buckets = Array.from({ length: 7 }, (_, i) => ({
    day: today - (6 - i) * DAY_MS,
    count: 0,
  }));

  for (const lead of leads) {
    if (!lead.createdAt) continue;
    const time = new Date(lead.createdAt).getTime();
    if (Number.isNaN(time)) continue;
    const day = startOfDay(new Date(time));
    const bucket = buckets.find((b) => b.day === day);
    if (bucket) bucket.count += 1;
  }

  return buckets.map((b) => ({
    label: new Date(b.day).toLocaleDateString("en-GB", { weekday: "short" }),
    count: b.count,
  }));
}

function timeAgo(iso?: string): string {
  if (!iso) return "";
  const diff = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(diff)) return "";
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function OverviewTab({
  leads,
  projects,
  services,
  clients,
  testimonials,
  team,
  posts,
  products,
  goToTab,
}: {
  leads: any[];
  projects: any[];
  services: any[];
  clients: any[];
  testimonials: any[];
  team: any[];
  posts: CmsBlogPost[];
  products: Product[];
  goToTab: (tab: AdminTab) => void;
}) {
  const [audit, setAudit] = useState<AuditEntry[]>([]);

  useEffect(() => {
    let active = true;
    getRecentAuditEntries(8).then((entries) => {
      if (active) setAudit(entries);
    });
    return () => {
      active = false;
    };
  }, []);

  const unreadLeads = leads.filter((l) => !l.read);
  const pendingReviews = testimonials.filter((t) => t.approved === false);
  const drafts = posts.filter((p) => !p.published);
  const chart = useMemo(() => leadsPerDay(leads), [leads]);
  const chartMax = Math.max(...chart.map((c) => c.count), 1);
  const weekTotal = chart.reduce((sum, c) => sum + c.count, 0);

  const pipeline = useMemo(() => {
    const counts = Object.fromEntries(LEAD_STATUSES.map((s) => [s, 0])) as Record<LeadStatus, number>;
    for (const lead of leads) {
      const status = (LEAD_STATUSES as readonly string[]).includes(lead.status) ? lead.status : "new";
      counts[status as LeadStatus] += 1;
    }
    return counts;
  }, [leads]);

  /** Content gaps worth fixing — each one links straight to the right tab. */
  const attention = useMemo(() => {
    const items: { label: string; tab: AdminTab; tone: "amber" | "red" | "cyan" }[] = [];
    if (unreadLeads.length)
      items.push({ label: `${unreadLeads.length} unread lead(s)`, tab: "leads", tone: "cyan" });
    if (pendingReviews.length)
      items.push({
        label: `${pendingReviews.length} review(s) awaiting approval`,
        tab: "testimonials",
        tone: "amber",
      });
    if (drafts.length) items.push({ label: `${drafts.length} unpublished draft(s)`, tab: "blog", tone: "amber" });

    const projectsWithoutImages = projects.filter((p) => !p.image && !p.images?.length).length;
    if (projectsWithoutImages)
      items.push({ label: `${projectsWithoutImages} project(s) without images`, tab: "projects", tone: "amber" });

    const missingArabic = [
      ...projects.filter((p) => !p.title_ar || !p.description_ar).map(() => "project"),
      ...services.filter((s) => !s.title_ar || !s.description_ar).map(() => "service"),
      ...posts.filter((p) => !p.title_ar || !p.content_ar).map(() => "article"),
    ].length;
    if (missingArabic)
      items.push({ label: `${missingArabic} item(s) missing Arabic content`, tab: "projects", tone: "red" });

    return items;
  }, [unreadLeads.length, pendingReviews.length, drafts.length, projects, services, posts]);

  const tiles = [
    { label: "Leads captured", value: leads.length, tab: "leads" as AdminTab, accent: false },
    { label: "Unread leads", value: unreadLeads.length, tab: "leads" as AdminTab, accent: unreadLeads.length > 0 },
    { label: "Won deals", value: pipeline.won, tab: "leads" as AdminTab, accent: false },
    { label: "Projects", value: projects.length, tab: "projects" as AdminTab, accent: false },
    { label: "Services", value: services.length, tab: "services" as AdminTab, accent: false },
    { label: "Clients", value: clients.length, tab: "clients" as AdminTab, accent: false },
    { label: "Products", value: products.length, tab: "products" as AdminTab, accent: false },
    { label: "Articles", value: posts.length, tab: "blog" as AdminTab, accent: false },
    {
      label: "Reviews pending",
      value: pendingReviews.length,
      tab: "testimonials" as AdminTab,
      accent: pendingReviews.length > 0,
    },
    { label: "Team members", value: team.length, tab: "team" as AdminTab, accent: false },
  ];

  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {tiles.map((tile) => (
          <button
            key={tile.label}
            onClick={() => goToTab(tile.tab)}
            className="glass-panel p-4 sm:p-5 rounded-2xl flex flex-col gap-2 text-start hover:border-brand-cyan/25 transition-all cursor-pointer"
          >
            <span className="text-white/40 text-[10px] uppercase font-semibold font-syne leading-tight">
              {tile.label}
            </span>
            <span
              className={`text-2xl font-bold font-mono ${tile.accent ? "text-brand-cyan" : "text-white"}`}
            >
              {tile.value}
            </span>
          </button>
        ))}
      </div>

      {attention.length > 0 && (
        <Panel>
          <PanelHeader title="Needs attention" subtitle="Open items across the site, newest data." />
          <div className="flex flex-col gap-2">
            {attention.map((item) => (
              <button
                key={item.label}
                onClick={() => goToTab(item.tab)}
                className="flex items-center justify-between gap-3 p-3 rounded-xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.03] transition-colors text-start cursor-pointer"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <TriangleAlert
                    className={`w-4 h-4 shrink-0 ${
                      item.tone === "red"
                        ? "text-red-400"
                        : item.tone === "amber"
                          ? "text-amber-400"
                          : "text-brand-cyan"
                    }`}
                  />
                  <span className="text-white/80 text-xs font-dm-sans">{item.label}</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-white/30 shrink-0" />
              </button>
            ))}
          </div>
        </Panel>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Panel>
          <PanelHeader
            title="Lead volume"
            subtitle={`${weekTotal} in the last 7 days · ${leads.length} all time`}
          />
          <div className="grid grid-cols-7 gap-2 items-end h-32 border-b border-white/5 pb-2">
            {chart.map((day, i) => (
              <div key={`${day.label}-${i}`} className="flex flex-col items-center gap-1.5 w-full justify-end h-full">
                <span className="text-[10px] text-white/50 font-mono">{day.count}</span>
                <div
                  style={{ height: `${Math.round((day.count / chartMax) * 100)}%` }}
                  className="w-full rounded-t bg-gradient-to-t from-brand-navy to-brand-cyan/60 min-h-[2px]"
                />
                <span className="text-[9px] text-white/30 font-mono">{day.label}</span>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {LEAD_STATUSES.map((status) => (
              <span key={status} className="flex items-center gap-1.5">
                <Badge
                  tone={
                    status === "won"
                      ? "green"
                      : status === "lost"
                        ? "red"
                        : status === "new"
                          ? "cyan"
                          : status === "quoted"
                            ? "purple"
                            : "amber"
                  }
                >
                  {status} {pipeline[status]}
                </Badge>
              </span>
            ))}
          </div>
        </Panel>

        <Panel>
          <PanelHeader
            title="Latest leads"
            actions={
              leads.length > 0 && (
                <button
                  onClick={() => goToTab("leads")}
                  className="text-brand-cyan text-[11px] font-syne font-semibold hover:underline cursor-pointer"
                >
                  View all
                </button>
              )
            }
          />
          {leads.length === 0 ? (
            <EmptyState label="No leads yet" hint="Contact-form submissions appear here instantly." />
          ) : (
            <div className="flex flex-col gap-2">
              {leads.slice(0, 6).map((lead) => (
                <div
                  key={lead.id}
                  className={`flex items-start justify-between gap-3 p-3 rounded-xl border border-white/5 ${
                    !lead.read ? "bg-brand-cyan/[0.04]" : "bg-white/[0.01]"
                  }`}
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="text-white text-xs font-semibold break-words">
                      {lead.name || "Unnamed"}
                    </span>
                    <span className="text-white/40 text-[10px] break-all">{lead.email}</span>
                  </div>
                  <span className="text-white/30 text-[10px] font-mono shrink-0 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {timeAgo(lead.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>

      <Panel>
        <PanelHeader
          title="Recent admin activity"
          subtitle="Append-only audit trail of content changes."
        />
        {audit.length === 0 ? (
          <EmptyState
            label="No activity recorded yet"
            hint="Content changes made from here on are logged with who and when."
          />
        ) : (
          <div className="flex flex-col gap-2">
            {audit.map((entry, i) => (
              <div
                key={entry.id || i}
                className="flex items-start justify-between gap-3 p-3 rounded-xl border border-white/5 bg-white/[0.01]"
              >
                <span className="flex items-start gap-2.5 min-w-0">
                  <History className="w-3.5 h-3.5 text-white/30 shrink-0 mt-0.5" />
                  <span className="flex flex-col gap-0.5 min-w-0">
                    <span className="text-white/80 text-xs font-dm-sans break-words">
                      <span className="text-brand-cyan font-mono">{entry.action}</span> {entry.entity} —{" "}
                      {entry.label}
                    </span>
                    <span className="text-white/35 text-[10px]">{entry.actor}</span>
                  </span>
                </span>
                <span className="text-white/30 text-[10px] font-mono shrink-0">{timeAgo(entry.at)}</span>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
