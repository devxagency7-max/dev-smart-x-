import { initializeApp, getApps, getApp, cert } from "firebase-admin/app";
import { getMessaging } from "firebase-admin/messaging";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";
import { normalizePrivateKey } from "./normalize-private-key";

const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
const privateKey = normalizePrivateKey(process.env.FIREBASE_ADMIN_PRIVATE_KEY);

const hasCredentials = !!(projectId && clientEmail && privateKey);

/**
 * Initialising with a malformed key throws synchronously, which would take down
 * every route that merely imports this module. Degrade to "not configured"
 * instead and log once, so the failure is visible without being fatal.
 */
function createAdminApp() {
  if (!hasCredentials) return null;
  try {
    return getApps().length === 0
      ? initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) })
      : getApp();
  } catch (error) {
    console.error(
      "Firebase Admin SDK failed to initialise — check FIREBASE_ADMIN_PRIVATE_KEY:",
      error
    );
    return null;
  }
}

const adminApp = createAdminApp();

export const isAdminSdkConfigured = !!adminApp;
export const adminMessaging = adminApp ? getMessaging(adminApp) : null;
export const adminDb = adminApp ? getFirestore(adminApp) : null;
export const adminAuth = adminApp ? getAuth(adminApp) : null;
