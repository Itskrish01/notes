const host = () => (typeof window !== "undefined" ? window.location.host : "this domain");

const AUTH_MESSAGES: Record<string, () => string> = {
  "auth/invalid-credential": () => "That email and password don't match.",
  "auth/invalid-login-credentials": () => "That email and password don't match.",
  "auth/invalid-email": () => "That doesn't look like a valid email.",
  "auth/missing-email": () => "Enter your email address.",
  "auth/missing-password": () => "Enter your password.",
  "auth/user-not-found": () => "No account exists for that email.",
  "auth/wrong-password": () => "That email and password don't match.",
  "auth/user-disabled": () => "This account has been disabled.",
  "auth/email-already-in-use": () => "An account already exists for that email — try logging in.",
  "auth/weak-password": () => "Use at least 6 characters for your password.",
  "auth/too-many-requests": () => "Too many attempts. Try again in a minute.",
  "auth/popup-closed-by-user": () => "The Google window was closed before sign-in finished.",
  "auth/cancelled-popup-request": () => "Sign-in was cancelled.",
  "auth/popup-blocked": () => "Your browser blocked the Google popup — allow popups for this site and try again.",
  "auth/network-request-failed": () => "Couldn't reach Firebase — check your connection or ad-blocker.",
  "auth/requires-recent-login": () => "Please sign in again to continue.",
  "auth/unauthorized-domain": () =>
    `${host()} isn't allowed to sign in yet. Add it in Firebase → Authentication → Settings → Authorized domains.`,
  "auth/operation-not-allowed": () => "This sign-in method isn't enabled in the Firebase console.",
  "auth/admin-restricted-operation": () => "This sign-in method isn't enabled in the Firebase console.",
  "auth/configuration-not-found": () => "Firebase Authentication isn't set up for this project yet.",
  "auth/invalid-api-key": () => "The Firebase API key is invalid — check NEXT_PUBLIC_FIREBASE_API_KEY in Vercel.",
  "auth/api-key-not-valid.-please-pass-a-valid-api-key.": () =>
    "The Firebase API key is invalid — check NEXT_PUBLIC_FIREBASE_API_KEY in Vercel.",
  "auth/app-not-authorized": () => `${host()} isn't authorized to use this Firebase project.`,
  "auth/web-storage-unsupported": () => "Your browser is blocking storage this site needs (try disabling private mode).",
  "auth/internal-error": () => "Firebase returned an internal error. Please try again.",
  "permission-denied": () => "You don't have access to that.",
  unavailable: () => "You're offline — changes will sync when you reconnect.",
};

export function errorCode(error: unknown): string {
  return typeof error === "object" && error && "code" in error ? String((error as { code: unknown }).code) : "";
}

export function friendlyError(error: unknown, fallback = "Something went wrong.") {
  const code = errorCode(error);
  if (code && AUTH_MESSAGES[code]) return AUTH_MESSAGES[code]();
  if (code) return `${fallback} (${code})`;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
