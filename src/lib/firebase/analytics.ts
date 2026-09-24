import { getFirebaseApp } from "./app";

let started = false;

/** Lazily loads Firebase Analytics in supported browsers only. */
export async function startAnalytics() {
  if (started || typeof window === "undefined") return;
  started = true;
  try {
    const { getAnalytics, isSupported } = await import("firebase/analytics");
    if (await isSupported()) getAnalytics(getFirebaseApp());
  } catch {
    // Analytics is best-effort (blocked by extensions, private mode, etc.)
  }
}

export async function track(event: string, params?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  try {
    const { getAnalytics, isSupported, logEvent } = await import(
      "firebase/analytics"
    );
    if (await isSupported()) logEvent(getAnalytics(getFirebaseApp()), event, params);
  } catch {
    /* ignore */
  }
}
