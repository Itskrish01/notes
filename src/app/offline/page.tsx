"use client";

import { CloudOff } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function OfflinePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[900px] flex-col justify-center px-5 py-16 sm:px-8">
      <span className="grid size-14 place-items-center rounded-full border-2 border-line bg-lavender text-vast">
        <CloudOff className="size-6" />
      </span>
      <h1 className="mt-8 font-serif text-heading-lg">
        You&apos;re offline.
        <br />
        <span className="text-muted">Your notes aren&apos;t.</span>
      </h1>
      <p className="mt-6 max-w-lg text-body text-ink-soft">
        Notes you&apos;ve opened before are cached on this device, and edits sync as soon as you reconnect.
      </p>
      <Button variant="primary" size="lg" className="mt-10 w-fit" onClick={() => window.location.reload()}>
        Try again
      </Button>
    </main>
  );
}
