import "server-only";
import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { firebaseConfig } from "./config";

let app: App | null = null;

/**
 * Optional privileged access used only for crediting purchases.
 * Configure FIREBASE_SERVICE_ACCOUNT_KEY (the service-account JSON, raw or
 * base64) — or FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY.
 * Returns null when not configured.
 */
export function getAdminDb(): Firestore | null {
  if (!app) {
    const existing = getApps()[0];
    if (existing) {
      app = existing;
    } else {
      const credentials = readServiceAccount();
      if (!credentials) return null;
      app = initializeApp({
        credential: cert(credentials),
        projectId: firebaseConfig.projectId,
      });
    }
  }
  return getFirestore(app);
}

function readServiceAccount() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (raw) {
    const json = raw.trim().startsWith("{")
      ? raw
      : Buffer.from(raw, "base64").toString("utf8");
    const parsed = JSON.parse(json);
    return {
      projectId: parsed.project_id,
      clientEmail: parsed.client_email,
      privateKey: parsed.private_key,
    };
  }
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");
  if (clientEmail && privateKey) {
    return { projectId: firebaseConfig.projectId, clientEmail, privateKey };
  }
  return null;
}
