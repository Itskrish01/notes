import Link from "next/link";
import { CircleSlash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IconTile } from "@/components/ui/marks";

export default function PaymentCancelledPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-[640px] flex-col items-center justify-center px-5 py-16 text-center">
      <IconTile tone="orange">
        <CircleSlash />
      </IconTile>
      <h1 className="mt-6 text-heading font-semibold text-ink">Checkout cancelled</h1>
      <p className="mt-3 text-[16px] text-body">No charge was made. Your notes are right where you left them.</p>
      <div className="mt-8 flex gap-2">
        <Button asChild variant="primary">
          <Link href="/dashboard/billing">Try again</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/dashboard">Back to notes</Link>
        </Button>
      </div>
    </div>
  );
}
