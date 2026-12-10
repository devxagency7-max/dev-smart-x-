/**
 * Name of the httpOnly admin session cookie.
 *
 * Kept in its own dependency-free module so `proxy.ts` can import it without
 * pulling the Firebase Admin SDK into the proxy bundle.
 *
 * `__session` is deliberate: it is the only cookie name Firebase Hosting
 * forwards to the origin, which keeps the setup portable.
 */
export const ADMIN_SESSION_COOKIE = "__session";
