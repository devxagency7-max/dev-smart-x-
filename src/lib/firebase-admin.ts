import { initializeApp, getApps, getApp, cert } from "firebase-admin/app";
import { getMessaging } from "firebase-admin/messaging";
import { getFirestore } from "firebase-admin/firestore";

const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");

export const isAdminSdkConfigured = !!(projectId && clientEmail && privateKey);

const adminApp = isAdminSdkConfigured
  ? getApps().length === 0
    ? initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) })
    : getApp()
  : null;

export const adminMessaging = adminApp ? getMessaging(adminApp) : null;
export const adminDb = adminApp ? getFirestore(adminApp) : null;
