"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  deleteUser,
  EmailAuthProvider,
  GoogleAuthProvider,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  updatePassword,
  updateProfile,
} from "firebase/auth";
import { serverTimestamp, setDoc } from "firebase/firestore";
import { ArrowUpRight, Download, KeyRound, LogOut, Mail, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/providers/auth-provider";
import { useWorkspace } from "@/providers/workspace-provider";
import { Avatar } from "@/components/app/user-menu";
import { ThemeSegmented } from "@/components/app/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { deleteAllUserData, userRef } from "@/lib/notes-db";
import { friendlyError } from "@/lib/firebase/errors";
import { downloadFile, htmlToMarkdown } from "@/lib/text";
import { formatDate } from "@/lib/utils";

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-6 border-t-2 border-stone py-10 md:grid-cols-[280px_1fr]">
      <div>
        <h2 className="font-serif text-[32px] leading-none tracking-[-0.02em]">{title}</h2>
        {description && <p className="mt-3 text-[15px] leading-snug text-muted">{description}</p>}
      </div>
      <div>{children}</div>
    </section>
  );
}

export default function SettingsPage() {
  const router = useRouter();
  const { user, refreshUser, resetPassword, signOut } = useAuth();
  const { notes, tags, credits } = useWorkspace();
  const [name, setName] = useState(user?.displayName ?? "");
  const [savingName, setSavingName] = useState(false);
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [savingPw, setSavingPw] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deletePw, setDeletePw] = useState("");

  if (!user) return null;
  const hasPassword = user.providerData.some((p) => p.providerId === "password");
  const hasGoogle = user.providerData.some((p) => p.providerId === "google.com");

  async function saveName(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSavingName(true);
    try {
      await updateProfile(user, { displayName: name.trim() });
      await setDoc(userRef(user.uid), { name: name.trim(), updatedAt: serverTimestamp() }, { merge: true });
      await refreshUser();
      toast.success("Profile updated");
    } catch (err) {
      toast.error(friendlyError(err));
    } finally {
      setSavingName(false);
    }
  }

  async function reauth(password?: string) {
    if (!user) return;
    if (hasPassword && password) {
      await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email!, password));
    } else if (hasGoogle) {
      await reauthenticateWithPopup(user, new GoogleAuthProvider());
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    if (newPw.length < 6) {
      toast.error("Use at least 6 characters.");
      return;
    }
    setSavingPw(true);
    try {
      await reauth(currentPw);
      await updatePassword(user, newPw);
      setCurrentPw("");
      setNewPw("");
      toast.success("Password changed");
    } catch (err) {
      toast.error(friendlyError(err));
    } finally {
      setSavingPw(false);
    }
  }

  function exportAll(format: "json" | "md") {
    const stamp = new Date().toISOString().slice(0, 10);
    const tagName = (id: string) => tags.find((t) => t.id === id)?.name ?? id;
    if (format === "json") {
      const data = notes.map((n) => ({
        title: n.title,
        content: n.content,
        tags: n.tagIds.map(tagName),
        favorite: n.isFavorite,
        archived: n.isArchived,
        public: n.isPublic,
        createdAt: new Date(n.createdAt).toISOString(),
        updatedAt: new Date(n.updatedAt).toISOString(),
      }));
      downloadFile(`notes-${stamp}.json`, JSON.stringify(data, null, 2), "application/json");
    } else {
      const md = notes
        .map((n) => {
          const t = n.tagIds.map((id) => `#${tagName(id)}`).join(" ");
          return `# ${n.title || "Untitled"}\n\n${t ? `${t}\n\n` : ""}${htmlToMarkdown(n.content)}`;
        })
        .join("\n\n---\n\n");
      downloadFile(`notes-${stamp}.md`, md, "text/markdown");
    }
    toast.success(`Exported ${notes.length} notes`);
  }

  async function deleteAccount() {
    if (!user) return;
    try {
      await reauth(deletePw);
      await deleteAllUserData(user.uid);
      await deleteUser(user);
      toast.success("Your account has been deleted");
      router.replace("/");
    } catch (err) {
      toast.error(friendlyError(err));
      throw err;
    }
  }

  return (
    <div className="mx-auto max-w-[1000px] px-4 pb-24 pt-6 sm:px-8 lg:pt-10">
      <p className="text-sm font-medium uppercase tracking-[0.14em] text-muted">Account</p>
      <h1 className="mt-3 font-serif text-heading-lg">Settings.</h1>

      <div className="mt-10 flex flex-col gap-6 rounded-[40px] bg-chamber p-6 text-chamber-ink sm:flex-row sm:items-center sm:p-8">
        <Avatar name={user.displayName || user.email} photo={user.photoURL} className="size-16 text-lg" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-serif text-[34px] leading-none">{user.displayName || "Unnamed writer"}</p>
          <p className="mt-2 truncate text-[15px] opacity-60">
            {user.email} · Member since {formatDate(user.metadata.creationTime ?? Date.now())}
          </p>
        </div>
        <div className="flex gap-6 sm:text-right">
          <div>
            <p className="font-serif text-[36px] leading-none">{notes.length}</p>
            <p className="text-sm opacity-60">notes</p>
          </div>
          <div>
            <p className="font-serif text-[36px] leading-none">{credits ?? "—"}</p>
            <p className="text-sm opacity-60">credits</p>
          </div>
        </div>
      </div>

      <div className="mt-10">
        <Section title="Profile" description="How your name appears on notes you publish.">
          <form onSubmit={saveName} className="space-y-5">
            <div>
              <Label htmlFor="name">Display name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <div className="flex h-12 items-center gap-2 rounded-input border-2 border-stone bg-sunken px-4 text-muted">
                <Mail className="size-4" /> {user.email}
              </div>
            </div>
            <Button type="submit" variant="primary" disabled={savingName || name.trim() === (user.displayName ?? "")}>
              {savingName && <Spinner />} Save profile
            </Button>
          </form>
        </Section>

        <Section title="Appearance" description="Cream paper by day, velvet ink by night.">
          <ThemeSegmented />
        </Section>

        <Section
          title="Security"
          description={
            hasPassword
              ? "Change your password. You'll confirm your current one first."
              : "You sign in with Google — there's no password to manage."
          }
        >
          {hasPassword ? (
            <form onSubmit={changePassword} className="space-y-5">
              <div>
                <Label htmlFor="current">Current password</Label>
                <Input id="current" type="password" autoComplete="current-password" value={currentPw} onChange={(e) => setCurrentPw(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="new">New password</Label>
                <Input id="new" type="password" autoComplete="new-password" value={newPw} onChange={(e) => setNewPw(e.target.value)} placeholder="At least 6 characters" />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="submit" variant="primary" disabled={savingPw || !currentPw || !newPw}>
                  {savingPw ? <Spinner /> : <KeyRound />} Change password
                </Button>
                <Button
                  variant="ghost"
                  onClick={async () => {
                    await resetPassword(user.email!);
                    toast.success("Reset link sent to your inbox");
                  }}
                >
                  Email me a reset link
                </Button>
              </div>
            </form>
          ) : (
            <div className="flex items-center gap-3 rounded-[24px] border-2 border-line p-4">
              <span className="rounded-full bg-forest px-3 py-1.5 text-sm font-medium text-cream">Google</span>
              <span className="text-[15px] text-muted">Connected as {user.email}</span>
            </div>
          )}
          <Button
            variant="secondary"
            className="mt-6"
            onClick={async () => {
              await signOut();
              router.replace("/login");
            }}
          >
            <LogOut /> Log out
          </Button>
        </Section>

        <Section title="Your data" description="Everything you write is yours. Take it with you any time.">
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => exportAll("md")} disabled={!notes.length}>
              <Download /> Export as Markdown
            </Button>
            <Button variant="secondary" onClick={() => exportAll("json")} disabled={!notes.length}>
              <Download /> Export as JSON
            </Button>
          </div>
          <Link
            href="/dashboard/billing"
            className="mt-6 inline-flex items-center gap-1 text-[15px] font-medium underline decoration-lavender-deep decoration-2 underline-offset-4"
          >
            Credits & billing <ArrowUpRight className="size-4" />
          </Link>
        </Section>

        <Section title="Danger zone" description="Permanently delete your account, notes and tags.">
          <div className="rounded-[32px] border-2 border-danger/60 p-6">
            <p className="text-[15px]">
              This removes <strong>{notes.length} notes</strong> and <strong>{tags.length} tags</strong>, unpublishes
              every shared link, and deletes your login. It cannot be undone.
            </p>
            <Button variant="danger" className="mt-5" onClick={() => setConfirmDelete(true)}>
              <Trash2 /> Delete account
            </Button>
          </div>
        </Section>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete your account?"
        description="All notes, tags and shared links will be permanently removed."
        confirmLabel="Delete everything"
        destructive
        onConfirm={deleteAccount}
      >
        {hasPassword && (
          <div className="mt-5">
            <Label htmlFor="delete-pw">Confirm with your password</Label>
            <Input id="delete-pw" type="password" value={deletePw} onChange={(e) => setDeletePw(e.target.value)} />
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
}
