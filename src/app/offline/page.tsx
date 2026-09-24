"use client";

import { CloudOff } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function OfflinePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 text-center">
      <span className="grid size-12 place-items-center rounded-xl bg-sky text-black">
        <CloudOff className="size-6" />
      </span>
      <h1 className="mt-6 text-display-sm font-bold">You&apos;re offline</h1>
      <p className="mt-4 max-w-md font-serif text-[19px] leading-[1.56] text-body">
        Notes you&apos;ve opened before are cached on this device, and edits sync as soon as you reconnect.
      </p>
      <Button variant="primary" size="lg" className="mt-8" onClick={() => window.location.reload()}>
        Try again
      </Button>
    </main>
  );
}
