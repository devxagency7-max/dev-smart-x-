import { adminDb, adminMessaging } from "./firebase-admin";

/**
 * Fans a push notification out to every registered admin device and prunes
 * tokens Firebase reports as dead. Safe to call when push is unconfigured.
 */
export async function sendAdminPush(
  title: string,
  body: string,
  url?: string
): Promise<{ sent: number; failed: number }> {
  if (!adminMessaging || !adminDb) return { sent: 0, failed: 0 };

  const tokensSnap = await adminDb.collection("adminPushTokens").get();
  const tokens = tokensSnap.docs.map((d) => d.id);
  if (tokens.length === 0) return { sent: 0, failed: 0 };

  const response = await adminMessaging.sendEachForMulticast({
    tokens,
    notification: { title, body },
    data: url ? { url } : undefined,
    webpush: {
      notification: { icon: "/logo-circle.png" },
      fcmOptions: url ? { link: url } : undefined,
    },
  });

  const invalidTokens: string[] = [];
  response.responses.forEach((r, i) => {
    const code = r.error?.code;
    if (
      !r.success &&
      (code === "messaging/registration-token-not-registered" ||
        code === "messaging/invalid-registration-token")
    ) {
      invalidTokens.push(tokens[i]);
    }
  });
  await Promise.all(
    invalidTokens.map((t) => adminDb!.collection("adminPushTokens").doc(t).delete())
  );

  return { sent: response.successCount, failed: response.failureCount };
}
