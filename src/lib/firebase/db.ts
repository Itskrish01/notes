import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from "firebase/firestore";
import { getFirebaseApp } from "./app";

let instance: Firestore | null = null;

/**
 * Firestore with an offline-first IndexedDB cache shared across tabs.
 * Reads are served instantly from cache and writes are queued while offline.
 */
export function getDb(): Firestore {
  if (instance) return instance;
  const app = getFirebaseApp();
  if (typeof window === "undefined") {
    instance = getFirestore(app);
    return instance;
  }
  try {
    instance = initializeFirestore(app, {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      }),
      ignoreUndefinedProperties: true,
    });
  } catch {
    // Already initialised (e.g. during fast refresh) — reuse it.
    instance = getFirestore(app);
  }
  return instance;
}
