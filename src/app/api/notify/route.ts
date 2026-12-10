import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { sendAdminPush } from "@/lib/admin-push";
import { isAdminSdkConfigured } from "@/lib/firebase-admin";

/**
 * Manual push trigger (admin only).
 *
 * Visitor-generated notifications are NOT sent through here — they are raised
 * server-side by /api/leads and /api/reviews, so this endpoint can stay locked.
 */
export async function POST(req: Request) {
  if (!isAdminSdkConfigured) {
    return NextResponse.json({ error: "Push notifications are not configured" }, { status: 503 });
  }

  const { error } = await requireAdminApi();
  if (error) return error;

  const { title, body, url } = await req.json().catch(() => ({}) as Record<string, string>);
  if (!title || !body) {
    return NextResponse.json({ error: "Missing title or body" }, { status: 400 });
  }

  const result = await sendAdminPush(String(title).slice(0, 120), String(body).slice(0, 300), url);
  return NextResponse.json(result);
}
