import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb, isAdminSdkConfigured } from "@/lib/firebase-admin";
import { sendAdminPush } from "@/lib/admin-push";
import { leadSchema, fieldErrors } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request-ip";

/**
 * Public contact-form endpoint.
 *
 * Writing through the Admin SDK (instead of letting the browser write straight
 * to Firestore) is what makes validation, rate limiting, and the server-side
 * admin notification enforceable.
 */
export async function POST(req: NextRequest) {
  if (!isAdminSdkConfigured || !adminDb) {
    return NextResponse.json({ error: "Lead storage is not configured" }, { status: 503 });
  }

  const ip = clientIp(req);
  const limit = rateLimit(`leads:${ip}`, 5, 10 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "You have sent several messages already. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  const payload = await req.json().catch(() => null);
  const parsed = leadSchema.safeParse(payload ?? {});
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check the form fields", fields: fieldErrors(parsed.error) },
      { status: 400 }
    );
  }

  // Honeypot hit: accept silently so bots do not learn they were filtered.
  if (parsed.data.website) return NextResponse.json({ ok: true });

  const { website: _honeypot, ...lead } = parsed.data;
  const id = `lead_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  try {
    await adminDb
      .collection("leads")
      .doc(id)
      .set({
        ...lead,
        id,
        status: "new",
        notes: "",
        read: false,
        createdAt: new Date().toISOString(),
        receivedAt: FieldValue.serverTimestamp(),
      });

    // Never let a push failure fail the visitor's submission.
    sendAdminPush(
      "New Project Request",
      `${lead.name} sent a project inquiry`,
      "/admin?tab=leads"
    ).catch((e) => console.error("Lead push failed:", e));

    return NextResponse.json({ ok: true, id });
  } catch (error) {
    console.error("Failed to store lead:", error);
    return NextResponse.json({ error: "Could not send your message. Please try again." }, { status: 500 });
  }
}
