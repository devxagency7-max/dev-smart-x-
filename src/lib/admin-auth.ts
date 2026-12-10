/**
 * Server-side admin authorization (Data Access Layer).
 *
 * The admin area uses two layers:
 *  1. `proxy.ts` does an *optimistic* check (is the session cookie present at all?)
 *     so unauthenticated visitors never download the dashboard.
 *  2. Everything that actually reads or writes data calls into this module, which
 *     verifies the Firebase session cookie with the Admin SDK and checks that the
 *     user carries the `admin` custom claim.
 *
 * Never import this from a Client Component.
 */
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { adminAuth, isAdminSdkConfigured } from "./firebase-admin";
import { ADMIN_SESSION_COOKIE } from "./admin-session-cookie";

export { ADMIN_SESSION_COOKIE };

/** Session lifetime. Firebase caps session cookies at 14 days. */
export const ADMIN_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 5; // 5 days

export type AdminSession = {
  uid: string;
  email: string;
  name: string;
};

/**
 * Emails allowed into the console even before a custom claim has been set.
 * Used to bootstrap the very first admin; prefer the `admin` claim afterwards.
 */
function emailAllowlist(): string[] {
  return (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

/** True when the decoded token belongs to someone allowed to administer the site. */
export function isAuthorizedAdmin(claims: { admin?: unknown; email?: string }): boolean {
  if (claims.admin === true) return true;
  const email = claims.email?.toLowerCase();
  return !!email && emailAllowlist().includes(email);
}

/**
 * Verifies the session cookie. Returns `null` for anonymous / non-admin visitors.
 * Memoized per render pass so a page and its data calls verify only once.
 */
export const getAdminSession = cache(async (): Promise<AdminSession | null> => {
  if (!isAdminSdkConfigured || !adminAuth) return null;

  const cookie = (await cookies()).get(ADMIN_SESSION_COOKIE)?.value;
  if (!cookie) return null;

  try {
    // checkRevoked: catches tokens invalidated by a password change or sign-out.
    const claims = await adminAuth.verifySessionCookie(cookie, true);
    if (!isAuthorizedAdmin(claims)) return null;
    return {
      uid: claims.uid,
      email: claims.email || "",
      name: (claims.name as string) || claims.email || "admin",
    };
  } catch {
    return null;
  }
});

/**
 * Local development without a service account (Mock Mode) has no way to mint a
 * real session cookie. Rather than locking the console out entirely, fall back
 * to a labelled dev identity — but only off production, and only when the
 * Admin SDK genuinely is not configured.
 */
function devFallbackSession(): AdminSession | null {
  if (process.env.NODE_ENV === "production") return null;
  if (isAdminSdkConfigured) return null;
  return { uid: "dev-local", email: "dev@localhost", name: "Local dev" };
}

/** For Server Components: redirects to the login page unless a valid admin session exists. */
export async function requireAdminPage(): Promise<AdminSession> {
  const session = (await getAdminSession()) ?? devFallbackSession();
  if (!session) redirect("/admin/login");
  return session;
}

/**
 * For Route Handlers. Returns either the session or a ready-to-return error
 * response, so handlers can stay a single `if` statement.
 */
export async function requireAdminApi(): Promise<
  { session: AdminSession; error: null } | { session: null; error: NextResponse }
> {
  const fallback = devFallbackSession();
  if (fallback) return { session: fallback, error: null };

  if (!isAdminSdkConfigured) {
    return {
      session: null,
      error: NextResponse.json({ error: "Admin SDK is not configured" }, { status: 503 }),
    };
  }
  const session = await getAdminSession();
  if (!session) {
    return {
      session: null,
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  return { session, error: null };
}
