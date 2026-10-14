"use client";

import { CloudOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IconTile } from "@/components/ui/marks";

export default function OfflinePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-canvas px-5 text-center">
      <IconTile>
        <CloudOff />
      </IconTile>
      <h1 className="mt-6 text-display-sm font-semibold text-ink">You&apos;re offline</h1>
      <p className="mt-4 max-w-md text-[18px] leading-[1.6] text-body">
        Notes you&apos;ve opened before are cached on this device, and edits sync as soon as you reconnect.
      </p>
      <Button variant="primary" size="lg" className="mt-8" onClick={() => window.location.reload()}>
        Try again
      </Button>
    </main>
  );
}
