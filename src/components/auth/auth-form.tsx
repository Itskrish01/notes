"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { LogoMark } from "@/components/ui/logo";
import { errorCode, friendlyError } from "@/lib/firebase/errors";

function GoogleG() {
  return (
    <svg viewBox="0 0 48 48" className="size-[18px]" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/dashboard";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
  const { user, loading, signInWithGoogle, completeRedirectSignIn, signInWithEmail, signUpWithEmail, resetPassword } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState<"email" | "google" | "reset" | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user) router.replace(safeNext);
  }, [loading, user, router, safeNext]);

  // Finish a Google sign-in that fell back to a full-page redirect.
  useEffect(() => {
    completeRedirectSignIn().catch((err) => {
      console.error("[auth]", err);
      setError(friendlyError(err));
    });
  }, [completeRedirectSignIn]);

  const isLogin = mode === "login";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!isLogin && password.length < 6) {
      setError("Use at least 6 characters for your password.");
      return;
    }
    setBusy("email");
    try {
      if (isLogin) await signInWithEmail(email.trim(), password);
      else await signUpWithEmail(name, email.trim(), password);
      toast.success(isLogin ? "Welcome back." : "Your notebook is ready.");
      router.replace(safeNext);
    } catch (err) {
      console.error("[auth]", err);
      setError(friendlyError(err));
      setBusy(null);
    }
  }

  async function onGoogle() {
    setError(null);
    setBusy("google");
    try {
      const signedIn = await signInWithGoogle();
      if (signedIn) router.replace(safeNext);
      // null → the browser is navigating to Google; keep the spinner.
    } catch (err) {
      const code = errorCode(err);
      if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
        setBusy(null);
        return;
      }
      console.error("[auth]", err);
      setError(friendlyError(err));
      setBusy(null);
    }
  }

  async function onReset() {
    if (!email.trim()) {
      setError("Enter your email above and we'll send a reset link.");
      return;
    }
    setBusy("reset");
    try {
      await resetPassword(email.trim());
      toast.success("Check your inbox for a reset link.");
      setError(null);
    } catch (err) {
      console.error("[auth]", err);
      setError(friendlyError(err));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="animate-rise text-center">
      <LogoMark className="mx-auto size-11 shadow-glow" />
      <h1 className="mt-6 text-heading font-semibold text-ink">
        {isLogin ? "Welcome back" : "Think it. Write it."}
      </h1>
      <p className="mt-2 text-[15px] text-body">
        {isLogin ? "Log in to your Notes AI account" : "Create your free account — 50 AI credits included"}
      </p>

      <Button
        variant="outline"
        size="lg"
        className="mt-8 w-full text-ink"
        onClick={onGoogle}
        disabled={!!busy}
      >
        {busy === "google" ? <Spinner /> : <GoogleG />}
        Continue with Google
      </Button>

      <div className="my-5 flex items-center gap-3 text-caption text-muted">
        <span className="h-px flex-1 bg-line" /> or
        <span className="h-px flex-1 bg-line" />
      </div>

      <form onSubmit={onSubmit} className="space-y-4 text-left" noValidate>
        {!isLogin && (
          <div>
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              autoComplete="name"
              placeholder="Ada Lovelace"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        )}
        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            {isLogin && (
              <button
                type="button"
                onClick={onReset}
                disabled={!!busy}
                className="mb-1.5 text-sm text-muted underline-offset-4 hover:text-primary hover:underline"
              >
                {busy === "reset" ? "Sending…" : "Forgot password?"}
              </button>
            )}
          </div>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete={isLogin ? "current-password" : "new-password"}
              placeholder={isLogin ? "Your password" : "At least 6 characters"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute right-1.5 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-hover hover:text-ink"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
            </button>
          </div>
        </div>

        {error && (
          <p role="alert" className="rounded-xl border border-danger/30 bg-danger-tint px-3 py-2.5 text-sm text-danger">
            {error}
          </p>
        )}

        <Button type="submit" variant="solid" size="lg" className="w-full" disabled={!!busy}>
          {busy === "email" && <Spinner />}
          {isLogin ? "Continue with email" : "Create account"}
          {busy !== "email" && <ArrowRight />}
        </Button>
      </form>

      <p className="mt-6 text-sm text-body">
        {isLogin ? "New here? " : "Already have an account? "}
        <Link
          href={`${isLogin ? "/register" : "/login"}${next !== "/dashboard" ? `?next=${encodeURIComponent(next)}` : ""}`}
          className="font-medium text-primary hover:underline"
        >
          {isLogin ? "Create an account" : "Log in"}
        </Link>
      </p>
    </div>
  );
}
