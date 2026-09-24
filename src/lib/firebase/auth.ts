import { getAuth, type Auth } from "firebase/auth";
import { getFirebaseApp } from "./app";

export function getFirebaseAuth(): Auth {
  return getAuth(getFirebaseApp());
}

/** Returns a fresh ID token for the signed-in (non-anonymous) user. */
export async function getIdToken(): Promise<string | null> {
  const user = getFirebaseAuth().currentUser;
  if (!user || user.isAnonymous) return null;
  return user.getIdToken();
}

/** fetch() wrapper that attaches the Firebase ID token as a Bearer token. */
export async function authedFetch(input: string, init: RequestInit = {}) {
  const token = await getIdToken();
  if (!token) throw new Error("You need to be signed in.");
  return fetch(input, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
      Authorization: `Bearer ${token}`,
    },
  });
}
