import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb, isAdminSdkConfigured } from "@/lib/firebase-admin";
import { sendAdminPush } from "@/lib/admin-push";
import { reviewSchema, fieldErrors } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request-ip";

/** Public review submission. Always lands unapproved, pending admin review. */
export async function POST(req: NextRequest) {
  if (!isAdminSdkConfigured || !adminDb) {
    return NextResponse.json({ error: "Review storage is not configured" }, { status: 503 });
  }

  const limit = rateLimit(`reviews:${clientIp(req)}`, 3, 60 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "You have already submitted a review recently. Thank you!" },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  const parsed = reviewSchema.safeParse((await req.json().catch(() => null)) ?? {});
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check the form fields", fields: fieldErrors(parsed.error) },
      { status: 400 }
    );
  }

  if (parsed.data.website) return NextResponse.json({ ok: true });

  const { author, company, text, rating } = parsed.data;
  const id = `rev_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  try {
    await adminDb
      .collection("testimonials")
      .doc(id)
      .set({
        id,
        author,
        company: company || "",
        text_en: text,
        text_ar: text,
        rating,
        photo: "",
        approved: false,
        createdAt: new Date().toISOString(),
        receivedAt: FieldValue.serverTimestamp(),
      });

    sendAdminPush(
      "New Review Submitted",
      `${author} left a review pending approval`,
      "/admin?tab=testimonials"
    ).catch((e) => console.error("Review push failed:", e));

    return NextResponse.json({ ok: true, id });
  } catch (error) {
    console.error("Failed to store review:", error);
    return NextResponse.json({ error: "Could not submit your review. Please try again." }, { status: 500 });
  }
}
