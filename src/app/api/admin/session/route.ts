import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminAuth, isAdminSdkConfigured } from "@/lib/firebase-admin";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE_SECONDS,
  isAuthorizedAdmin,
} from "@/lib/admin-auth";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request-ip";

/**
 * Exchanges a freshly minted Firebase ID token for an httpOnly session cookie.
 * The dashboard is gated on this cookie, so only accounts that carry the
 * `admin` claim (or sit on the ADMIN_EMAILS allowlist) can obtain one.
 */
export async function POST(req: NextRequest) {
  if (!isAdminSdkConfigured || !adminAuth) {
    return NextResponse.json({ error: "Admin SDK is not configured" }, { status: 503 });
  }

  // Brute-force guard: 10 attempts per IP per 10 minutes.
  const limit = rateLimit(`admin-session:${clientIp(req)}`, 10, 10 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Try again later." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  const { idToken } = await req.json().catch(() => ({ idToken: null }));
  if (typeof idToken !== "string" || !idToken) {
    return NextResponse.json({ error: "Missing idToken" }, { status: 400 });
  }

  try {
    const decoded = await adminAuth.verifyIdToken(idToken, true);

    if (!isAuthorizedAdmin(decoded)) {
      return NextResponse.json(
        { error: "This account is not authorized to access the admin console." },
        { status: 403 }
      );
    }

    const expiresIn = ADMIN_SESSION_MAX_AGE_SECONDS * 1000;
    const sessionCookie = await adminAuth.createSessionCookie(idToken, { expiresIn });

    (await cookies()).set({
      name: ADMIN_SESSION_COOKIE,
      value: sessionCookie,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: ADMIN_SESSION_MAX_AGE_SECONDS,
    });

    return NextResponse.json({ ok: true, email: decoded.email ?? null });
  } catch (error) {
    console.error("Admin session creation failed:", error);
    return NextResponse.json({ error: "Invalid or expired credentials" }, { status: 401 });
  }
}

/** Signs the admin out everywhere by revoking refresh tokens and clearing the cookie. */
export async function DELETE() {
  const store = await cookies();
  const existing = store.get(ADMIN_SESSION_COOKIE)?.value;

  if (existing && adminAuth) {
    try {
      const decoded = await adminAuth.verifySessionCookie(existing, false);
      await adminAuth.revokeRefreshTokens(decoded.sub);
    } catch {
      // Cookie was already invalid — clearing it is still the right outcome.
    }
  }

  store.delete(ADMIN_SESSION_COOKIE);
  return NextResponse.json({ ok: true });
}
