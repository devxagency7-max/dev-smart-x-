// ─────────────────────────────────────────────────────────────────────────────
//  POST /api/contact — the website's contact form, delivered by Resend.
//
//  The visitor's message lands straight in the company inbox; "Reply" goes
//  back to the visitor (reply_to). Nothing is stored.
//
//  Env (Vercel → Settings → Environment Variables, and .env.local):
//    RESEND_API_KEY      required
//    CONTACT_TO_EMAIL    where messages go
//    CONTACT_FROM_EMAIL  sender; onboarding@resend.dev until the domain is verified
//
//  Abuse: a hidden honeypot field, length limits, and a small per-IP limit.
// ─────────────────────────────────────────────────────────────────────────────

import { SERVICES } from "@/content/services";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>(); // best effort: per server instance

function limited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > MAX_PER_WINDOW;
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const clip = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(request: Request) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL || "DevSmartX Website <onboarding@resend.dev>";
  if (!key || !to) return Response.json({ ok: false, error: "not_configured" }, { status: 503 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "bad_request" }, { status: 400 });
  }

  // Bots fill every field; people never see this one.
  if (clip(body.website, 200)) return Response.json({ ok: true });

  const name = clip(body.name, 120);
  const email = clip(body.email, 200);
  const phone = clip(body.phone, 40);
  const company = clip(body.company, 160);
  const message = clip(body.message, 5000);
  const locale = body.locale === "ar" ? "ar" : "en";
  const service = SERVICES.find((s) => s.id === body.service);

  if (name.length < 2 || message.length < 5 || !EMAIL_RE.test(email)) {
    return Response.json({ ok: false, error: "invalid" }, { status: 422 });
  }

  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (limited(ip)) return Response.json({ ok: false, error: "rate_limited" }, { status: 429 });

  const rows: [string, string][] = [
    ["Name", name],
    ["Email", email],
    ["Phone", phone || "—"],
    ["Company", company || "—"],
    ["Service", service ? `${service.title.en} — ${service.title.ar}` : "—"],
    ["Site language", locale === "ar" ? "Arabic" : "English"],
  ];
  const html = `
  <div style="font-family:Segoe UI,Tahoma,Arial,sans-serif;background:#05080d;padding:28px;color:#e6edf7">
    <div style="max-width:620px;margin:auto;background:#0d1420;border:1px solid #1d2a3d;border-radius:16px;overflow:hidden">
      <div style="padding:20px 24px;background:#2F6FE4;color:#fff;font-weight:700;font-size:18px">New enquiry from devsmartx.com</div>
      <table style="width:100%;border-collapse:collapse;font-size:14px">
        ${rows.map(([k, v]) => `<tr><td style="padding:10px 24px;color:#8aa0bd;width:140px;border-bottom:1px solid #1d2a3d">${k}</td><td style="padding:10px 24px;border-bottom:1px solid #1d2a3d">${esc(v)}</td></tr>`).join("")}
      </table>
      <div style="padding:20px 24px;font-size:15px;line-height:1.8;white-space:pre-wrap" dir="auto">${esc(message)}</div>
      <div style="padding:14px 24px;color:#8aa0bd;font-size:12px;border-top:1px solid #1d2a3d">Reply to this email to answer ${esc(name)} directly.</div>
    </div>
  </div>`;
  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${message}`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: email,
      subject: `New enquiry — ${name}${service ? ` · ${service.title.en}` : ""}`,
      html,
      text,
      tags: [{ name: "source", value: "website-contact" }],
    }),
  });

  if (!res.ok) {
    console.error("resend failed", res.status, await res.text().catch(() => ""));
    return Response.json({ ok: false, error: "send_failed" }, { status: 502 });
  }
  return Response.json({ ok: true });
}
