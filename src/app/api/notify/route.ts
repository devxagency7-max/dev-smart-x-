import { NextRequest, NextResponse } from "next/server";
import { adminMessaging, adminDb, isAdminSdkConfigured } from "@/lib/firebase-admin";

export async function POST(req: NextRequest) {
  if (!isAdminSdkConfigured || !adminMessaging || !adminDb) {
    return NextResponse.json({ error: "Push notifications are not configured" }, { status: 503 });
  }

  const { title, body, url } = await req.json().catch(() => ({}));
  if (!title || !body) {
    return NextResponse.json({ error: "Missing title or body" }, { status: 400 });
  }

  const tokensSnap = await adminDb.collection("adminPushTokens").get();
  const tokens = tokensSnap.docs.map((d) => d.id);

  if (tokens.length === 0) {
    return NextResponse.json({ sent: 0 });
  }

  const response = await adminMessaging.sendEachForMulticast({
    tokens,
    notification: { title, body },
    data: url ? { url } : undefined,
    webpush: {
      notification: { icon: "/logo-circle.png" },
      fcmOptions: url ? { link: url } : undefined,
    },
  });

  // Clean up tokens that are no longer valid
  const invalidTokens: string[] = [];
  response.responses.forEach((r, i) => {
    if (!r.success && (r.error?.code === "messaging/registration-token-not-registered" || r.error?.code === "messaging/invalid-registration-token")) {
      invalidTokens.push(tokens[i]);
    }
  });
  await Promise.all(invalidTokens.map((t) => adminDb!.collection("adminPushTokens").doc(t).delete()));

  return NextResponse.json({ sent: response.successCount, failed: response.failureCount });
}
