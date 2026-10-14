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
import { ArrowUpRight, Download, KeyRound, LogOut, Mail, Settings, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/providers/auth-provider";
import { useWorkspace } from "@/providers/workspace-provider";
import { Avatar } from "@/components/app/user-menu";
import { PageHeader } from "@/components/app/page-header";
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
    <section className="grid gap-4 rounded-3xl border border-line bg-surface p-6 shadow-sm sm:p-8 md:grid-cols-[220px_1fr] md:gap-10">
      <div>
        <h2 className="text-[16px] font-semibold text-ink">{title}</h2>
        {description && <p className="mt-1 text-sm leading-relaxed text-body">{description}</p>}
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
    <div className="mx-auto max-w-[900px] px-4 pb-24 pt-8 sm:px-10 lg:pt-14">
      <PageHeader icon={<Settings />} title="Settings" description="Your profile, appearance, security and data." />

      <div className="mt-8 flex flex-col gap-5 rounded-3xl bg-[linear-gradient(180deg,var(--wash),var(--surface))] p-6 shadow-card sm:flex-row sm:items-center">
        <Avatar name={user.displayName || user.email} photo={user.photoURL} className="size-14 text-lg ring-4 ring-surface" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-heading-sm font-semibold text-ink">{user.displayName || "Unnamed writer"}</p>
          <p className="mt-0.5 truncate text-sm text-body">
            {user.email} · Member since {formatDate(user.metadata.creationTime ?? Date.now())}
          </p>
        </div>
        <div className="flex gap-2">
          <div className="rounded-2xl border border-line bg-surface px-4 py-2.5 shadow-sm">
            <p className="font-mono text-[22px] font-medium leading-none tracking-[-0.04em] text-ink">{notes.length}</p>
            <p className="mt-1.5 text-caption text-muted">notes</p>
          </div>
          <div className="rounded-2xl border border-line bg-surface px-4 py-2.5 shadow-sm">
            <p className="font-mono text-[22px] font-medium leading-none tracking-[-0.04em] text-primary">{credits ?? "—"}</p>
            <p className="mt-1.5 text-caption text-muted">credits</p>
          </div>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        <Section title="Profile" description="How your name appears on notes you publish.">
          <form onSubmit={saveName} className="space-y-5">
            <div>
              <Label htmlFor="name">Display name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <div className="flex h-11 items-center gap-2 rounded-xl border border-line bg-fog px-3.5 text-[15px] text-body">
                <Mail className="size-4" /> {user.email}
              </div>
            </div>
            <Button type="submit" variant="primary" disabled={savingName || name.trim() === (user.displayName ?? "")}>
              {savingName && <Spinner />} Save profile
            </Button>
          </form>
        </Section>

        <Section title="Appearance" description="A calm canvas by day, deep navy by night.">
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
            <div className="flex items-center gap-3 rounded-2xl border border-line p-3">
              <span className="rounded-full bg-primary-tint px-2.5 py-1 text-caption font-medium text-primary">Google</span>
              <span className="text-sm text-body">Connected as {user.email}</span>
            </div>
          )}
          <Button
            variant="outline"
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
            <Button variant="outline" onClick={() => exportAll("md")} disabled={!notes.length}>
              <Download /> Export as Markdown
            </Button>
            <Button variant="outline" onClick={() => exportAll("json")} disabled={!notes.length}>
              <Download /> Export as JSON
            </Button>
          </div>
          <Link
            href="/dashboard/billing"
            className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            Credits & billing <ArrowUpRight className="size-4" />
          </Link>
        </Section>

        <Section title="Danger zone" description="Permanently delete your account, notes and tags.">
          <div className="rounded-2xl border border-danger/40 bg-danger-tint/40 p-5">
            <p className="text-sm text-body">
              This removes <strong>{notes.length} notes</strong> and <strong>{tags.length} tags</strong>, unpublishes
              every shared link, and deletes your login. It cannot be undone.
            </p>
            <Button variant="danger" size="sm" className="mt-4" onClick={() => setConfirmDelete(true)}>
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
