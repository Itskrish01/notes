const AUTH_MESSAGES: Record<string, string> = {
  "auth/invalid-credential": "That email and password don't match.",
  "auth/invalid-email": "That doesn't look like a valid email.",
  "auth/user-not-found": "No account exists for that email.",
  "auth/wrong-password": "That email and password don't match.",
  "auth/email-already-in-use": "An account already exists for that email.",
  "auth/weak-password": "Use at least 6 characters for your password.",
  "auth/too-many-requests": "Too many attempts. Try again in a minute.",
  "auth/popup-closed-by-user": "Sign-in was cancelled.",
  "auth/cancelled-popup-request": "Sign-in was cancelled.",
  "auth/popup-blocked": "Your browser blocked the sign-in popup.",
  "auth/network-request-failed": "Network error — check your connection.",
  "auth/requires-recent-login": "Please sign in again to continue.",
  "auth/operation-not-allowed":
    "This sign-in method isn't enabled in the Firebase console yet.",
  "auth/admin-restricted-operation":
    "This sign-in method isn't enabled in the Firebase console yet.",
  "permission-denied": "You don't have access to that.",
  unavailable: "You're offline — changes will sync when you reconnect.",
};

export function friendlyError(error: unknown, fallback = "Something went wrong.") {
  const code =
    typeof error === "object" && error && "code" in error
      ? String((error as { code: unknown }).code)
      : "";
  if (code && AUTH_MESSAGES[code]) return AUTH_MESSAGES[code];
  if (error instanceof Error && error.message && !code) return error.message;
  return fallback;
}
