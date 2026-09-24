"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  createUserWithEmailAndPassword,
  getRedirectResult,
  GoogleAuthProvider,
  onIdTokenChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut as fbSignOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase/auth";
import { startAnalytics, track } from "@/lib/firebase/analytics";
import { errorCode } from "@/lib/firebase/errors";

interface AuthContextValue {
  /** Signed-in, non-anonymous user (null when signed out). */
  user: User | null;
  /** Any Firebase user, including anonymous visitors on public notes. */
  rawUser: User | null;
  loading: boolean;
  /** Resolves with the user, or null when it fell back to a full-page redirect. */
  signInWithGoogle: () => Promise<User | null>;
  /** Completes a Google redirect sign-in (call on the login/register pages). */
  completeRedirectSignIn: () => Promise<User | null>;
  signInWithEmail: (email: string, password: string) => Promise<User>;
  signUpWithEmail: (name: string, email: string, password: string) => Promise<User>;
  resetPassword: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [rawUser, setRawUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [, force] = useState(0);

  useEffect(() => {
    const auth = getFirebaseAuth();
    const unsub = onIdTokenChanged(auth, (u) => {
      setRawUser(u);
      setLoading(false);
    });
    startAnalytics();
    return unsub;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const auth = getFirebaseAuth();
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    try {
      const cred = await signInWithPopup(auth, provider);
      track("login", { method: "google" });
      return cred.user;
    } catch (err) {
      // Popup blocked (or popups unsupported here): continue with a full-page redirect.
      const code = errorCode(err);
      if (
        code === "auth/popup-blocked" ||
        code === "auth/operation-not-supported-in-this-environment" ||
        code === "auth/web-storage-unsupported"
      ) {
        await signInWithRedirect(auth, provider);
        return null;
      }
      throw err;
    }
  }, []);

  const completeRedirectSignIn = useCallback(async () => {
    const result = await getRedirectResult(getFirebaseAuth());
    if (result?.user) track("login", { method: "google_redirect" });
    return result?.user ?? null;
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(getFirebaseAuth(), email, password);
    track("login", { method: "password" });
    return cred.user;
  }, []);

  const signUpWithEmail = useCallback(
    async (name: string, email: string, password: string) => {
      const cred = await createUserWithEmailAndPassword(
        getFirebaseAuth(),
        email,
        password
      );
      if (name.trim()) await updateProfile(cred.user, { displayName: name.trim() });
      track("sign_up", { method: "password" });
      setRawUser(getFirebaseAuth().currentUser);
      force((n) => n + 1);
      return cred.user;
    },
    []
  );

  const resetPassword = useCallback(async (email: string) => {
    await sendPasswordResetEmail(getFirebaseAuth(), email);
  }, []);

  const signOut = useCallback(async () => {
    await fbSignOut(getFirebaseAuth());
  }, []);

  const refreshUser = useCallback(async () => {
    const current = getFirebaseAuth().currentUser;
    if (current) await current.reload();
    setRawUser(getFirebaseAuth().currentUser);
    force((n) => n + 1);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: rawUser && !rawUser.isAnonymous ? rawUser : null,
      rawUser,
      loading,
      signInWithGoogle,
      completeRedirectSignIn,
      signInWithEmail,
      signUpWithEmail,
      resetPassword,
      signOut,
      refreshUser,
    }),
    [rawUser, loading, signInWithGoogle, completeRedirectSignIn, signInWithEmail, signUpWithEmail, resetPassword, signOut, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
