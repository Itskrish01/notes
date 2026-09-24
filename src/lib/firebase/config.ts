// Firebase web config. These values are public identifiers (not secrets) —
// access is enforced by Firebase Auth + the Firestore security rules in
// /firestore.rules. Override any of them with NEXT_PUBLIC_FIREBASE_* env vars.
/** Ignores empty / whitespace / quoted values pasted into env settings. */
function pick(value: string | undefined, fallback: string) {
  const v = (value ?? "").trim().replace(/^["']|["']$/g, "");
  return v || fallback;
}

export const firebaseConfig = {
  apiKey:
    pick(process.env.NEXT_PUBLIC_FIREBASE_API_KEY, "AIzaSyDbqszAO5lfTDL4ovnueDnWM1FGxgYDNNg"),
  authDomain:
    pick(process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN, "notes-ai-11980.firebaseapp.com"),
  projectId: pick(process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID, "notes-ai-11980"),
  storageBucket:
    pick(process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET, "notes-ai-11980.firebasestorage.app"),
  messagingSenderId:
    pick(process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID, "521079484847"),
  appId:
    pick(process.env.NEXT_PUBLIC_FIREBASE_APP_ID, "1:521079484847:web:b243e7a18c3738e824ff5a"),
  measurementId:
    pick(process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID, "G-ZS0J35W56P"),
};

export const STARTER_CREDITS = 50;
